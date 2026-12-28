"""Local accounts and revocable sessions for this installation."""
import hashlib
import hmac
import re
import secrets
import sqlite3
import time
from contextlib import closing
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, Field

router = APIRouter(prefix="/auth")
GUEST = "guest"


def initialize(con):
    con.execute("""CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, role TEXT, salt BLOB, digest BLOB)""")
    con.execute("""CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY, user_id TEXT, expires INTEGER)""")


class Login(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=256)
    remember: bool = False


class Registration(Login):
    name: str = Field(min_length=2, max_length=80)
    role: Literal["Field Inspector", "Expert Reviewer", "Hub Supervisor"]


def derive(password, salt):
    return hashlib.scrypt(password.encode(), salt=salt, n=2**15, r=8, p=3, maxmem=64*1024**2)


def cookie(request):
    return f"autocheck_session_{request.url.port or 80}"


def fingerprint(token):
    return hashlib.sha256(token.encode()).hexdigest()


def profile(con, uid):
    if uid == GUEST:
        name, email, role = "Demo Inspector", "", "Field Inspector"
    else:
        row = con.execute("SELECT name,email,role FROM users WHERE id=?", (uid,)).fetchone()
        if not row:
            raise HTTPException(401, "Sign in again")
        name, email, role = row
    return dict(id=uid, email=email, name=name, role=role, isDemo=uid == GUEST,
                initials="".join(word[0].upper() for word in name.split()[:2]))


def revoke(con, request):
    token = request.cookies.get(cookie(request), "")
    con.execute("DELETE FROM sessions WHERE token_hash=? OR expires<=?", (fingerprint(token), time.time()))


def start(con, request, response, uid, remember=False):
    revoke(con, request)
    token = secrets.token_urlsafe(32)
    ttl = 30*86400 if remember else 12*3600
    con.execute("INSERT INTO sessions VALUES (?,?,?)", (fingerprint(token), uid, int(time.time())+ttl))
    response.set_cookie(cookie(request), token, httponly=True, samesite="strict",
                        max_age=ttl if remember else None, secure=request.url.scheme == "https")
    return profile(con, uid)


@router.get("/me")
def current(request: Request):
    token = request.cookies.get(cookie(request), "")
    with closing(request.app.state.db()) as con:
        row = con.execute("SELECT user_id FROM sessions WHERE token_hash=? AND expires>?",
                          (fingerprint(token), time.time())).fetchone()
        if not row:
            raise HTTPException(401, "Sign in again")
        return profile(con, row[0])


@router.post("/signup", status_code=201)
def signup(data: Registration, request: Request, response: Response):
    email, name = data.email.strip().casefold(), data.name.strip()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email) or len(name) < 2:
        raise HTTPException(422, "Check the name and email")
    uid, salt = secrets.token_hex(16), secrets.token_bytes(16)
    digest = derive(data.password, salt)
    with closing(request.app.state.db()) as con, con:
        try:
            con.execute("INSERT INTO users VALUES (?,?,?,?,?,?)", (uid, email, name, data.role, salt, digest))
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Email already registered")
        return start(con, request, response, uid, data.remember)


@router.post("/login")
def login(data: Login, request: Request, response: Response):
    with closing(request.app.state.db()) as con, con:
        row = con.execute("SELECT id,salt,digest FROM users WHERE email=?", (data.email.strip().casefold(),)).fetchone()
        digest = derive(data.password, row[1] if row else secrets.token_bytes(16))
        if not row or not hmac.compare_digest(digest, row[2]):
            raise HTTPException(401, "Invalid email or password")
        return start(con, request, response, row[0], data.remember)


@router.post("/demo")
def demo(request: Request, response: Response):
    with closing(request.app.state.db()) as con, con:
        return start(con, request, response, GUEST)


@router.post("/logout")
def logout(request: Request, response: Response):
    with closing(request.app.state.db()) as con, con:
        revoke(con, request)
    response.delete_cookie(cookie(request))
    return {"signed_out": True}
