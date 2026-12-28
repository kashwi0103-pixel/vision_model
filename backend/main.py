"""AutoCheck Pro. Run from the repo root with python -m backend.main."""
import base64
import binascii
import json
import logging
import os
import sqlite3
import threading
import uuid
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager, closing
from datetime import datetime, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image
from pydantic import BaseModel, Field, StrictFloat
from starlette.middleware.trustedhost import TrustedHostMiddleware

from backend import accounts, effort
from local_vision.adapter import Localizer
from local_vision.cues import CueReader
from local_vision.validation import validate

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "frontend" / "dist"
DATA = Path(os.getenv("AUTOCHECK_DATA_DIR", ROOT / "backend" / "data"))
IMAGES = DATA / "images"
AUDIO = DATA / "audio"
DB = DATA / "app.db"
ORIGINS = [accounts.ORIGIN] if accounts.ORIGIN else [f"http://{host}:{port}" for host in ("127.0.0.1", "localhost") for port in (8766, 5173)]
log = logging.getLogger("uvicorn.error")


def initialize():
    for folder in (IMAGES, AUDIO):
        folder.mkdir(parents=True, exist_ok=True)
    with closing(db()) as con, con:
        accounts.initialize(con)
        con.execute("CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, body TEXT)")
        con.execute("CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, job_id TEXT, body TEXT)")
        con.execute("""CREATE TABLE IF NOT EXISTS assignments (
            job_id TEXT PRIMARY KEY, reviewer TEXT NOT NULL, assigned TEXT NOT NULL)""")
        con.execute("CREATE INDEX IF NOT EXISTS assigned_reviewer ON assignments(reviewer)")
        for key, body in con.execute("SELECT id,body FROM jobs").fetchall():
            job = json.loads(body)
            if job["state"] in ("QUEUED", "RUNNING"):
                job.update(state="FAILED", stage="Interrupted", error="Worker restarted. Please retry.")
                con.execute("UPDATE jobs SET body=? WHERE id=?", (json.dumps(job), key))


def load_model():
    root = os.getenv("VISION_ENGINE_ROOT", ROOT.parent / "vision-engine")
    return Localizer(root, os.getenv("VISION_POLICY", "V15"))


@asynccontextmanager
async def lifespan(app):
    app.state.db = db
    initialize()
    app.state.busy = threading.Lock()
    app.state.model = None
    try:
        app.state.model = load_model()
        app.state.cues = CueReader()
        log.info("Ready: %s. Qwen files present: %s", app.state.model.version, app.state.cues.ready)
    except Exception:
        log.exception("Check VISION_ENGINE_ROOT and GPU runtime. Only history is available.")
    with ThreadPoolExecutor(max_workers=1) as pool:
        app.state.pool = pool
        yield


def db() -> sqlite3.Connection:
    return sqlite3.connect(DB, timeout=10)


def save_job(job: dict) -> None:
    with closing(db()) as con, con:
        con.execute("INSERT INTO jobs VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET body=excluded.body", (job["job_id"], json.dumps(job, allow_nan=False)))


# Jobs created before accounts were introduced belong to the local demo.
OWNER = "COALESCE(json_extract(jobs.body, '$.owner_id'), 'guest')"


# Each query checks the same permission, including direct media access.
ACCESS = f"""({OWNER}=:uid OR EXISTS (
    SELECT 1 FROM assignments a WHERE a.job_id=jobs.id AND a.reviewer=:uid))"""


def load_job(job_id: str, uid: str) -> dict:
    with closing(db()) as con:
        row = con.execute(f"SELECT body FROM jobs WHERE id=:job AND {ACCESS}",
                          {"job": job_id, "uid": uid}).fetchone()
    if not row:
        raise HTTPException(404, "Job not found")
    return json.loads(row[0])


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


# -------------------------------------------------------------------- app ---
app = FastAPI(title="AutoCheck Pro API", lifespan=lifespan)
app.include_router(accounts.router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


# The frontend reads errors from an "error" field.
@app.exception_handler(HTTPException)
def http_error(_: Request, exc: HTTPException):
    return JSONResponse({"error": exc.detail}, status_code=exc.status_code)


@app.exception_handler(RequestValidationError)
def invalid_request(_: Request, exc: RequestValidationError):
    return JSONResponse({"error": "Invalid request"}, status_code=422)


@app.middleware("http")
async def local_only(request: Request, call_next):
    origin = request.headers.get("origin")
    if origin and origin not in ORIGINS and (accounts.ORIGIN or origin != str(request.base_url).rstrip("/")):
        return JSONResponse({"error": "Untrusted origin"}, 403)
    if request.method == "POST":
        if request.headers.get("content-type", "").partition(";")[0] != "application/json":
            return JSONResponse({"error": "Use JSON"}, 415)
        size = request.headers.get("content-length", "")
        if not size.isdecimal() or len(size)>9 or not 0 < int(size) <= 14 * 1024 * 1024:
            return JSONResponse({"error": "Invalid request size"}, 413)
    response = await call_next(request)
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


app.add_middleware(TrustedHostMiddleware, allowed_hosts=[accounts.HOST] if accounts.ORIGIN else ["localhost","127.0.0.1"])


class JobRequest(BaseModel):
    mode: str
    localizer: str
    part: str
    roi: list[StrictFloat] = Field(min_length=4, max_length=4, strict=True)
    confirmed: bool = Field(strict=True)
    save: bool = Field(strict=True)
    image: str = Field(max_length=14_000_000)
    inspector: str = Field("", max_length=100)
    qwen: bool = Field(False, strict=True)


class NoteRequest(BaseModel):
    job_id: str
    author: str = Field(min_length=1, max_length=80)
    text: str = Field("", max_length=2000)
    kind: str
    evidence_checked: bool = Field(False, strict=True)
    decision: str = ""
    audio: str | None = Field(None, max_length=5_600_000)
    mime: str | None = None


def decode(data: str) -> bytes:
    try:
        return base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(400, "Invalid file data")


def require_model():
    if app.state.model is None:
        raise HTTPException(503, "Vision model unavailable. Check the server log.")
    return app.state.model


@app.get("/health")
def health():
    return dict(status="ok", localizer=require_model().version, sample=False,
                family=None, pack=None, backend="fastapi", qwen=app.state.cues.ready,
                device=str(app.state.model.encoder.device))


def process(job, image, bounds):
    try:
        job.update(state="RUNNING", stage="analyzing_selected_region")
        save_job(job)
        result = require_model().inspect(image, job["part"], bounds)
        if job.get("qwen_requested"):
            def progress(stage):
                job.update(stage=stage)
                save_job(job)
            app.state.cues.annotate(image, bounds, result, progress)
        job.update(state="COMPLETED", stage="Done", result=result)
        save_job(job)
    except Exception:
        log.exception("Analysis failed for %s", job["job_id"])
        job.update(state="FAILED", stage="Failed", result=None, error="Analysis failed. Please retry.")
        save_job(job)
    finally:
        app.state.busy.release()


@app.post("/vision/jobs", status_code=202)
def create_job(req: JobRequest, user=Depends(accounts.current)):
    model = require_model()
    if not app.state.busy.acquire(blocking=False):
        raise HTTPException(409, "Worker busy. Retry after the current inspection.")
    try:
        try:
            part, roi, image, bounds = validate(req.model_dump(), model.version)
        except (ValueError, TypeError, OSError, Image.DecompressionBombError, SyntaxError):
            raise HTTPException(422, "Confirm the model and region. Use a JPEG or PNG up to 10 MiB and 20 MP. Select at least 32 pixels on both sides and an aspect ratio up to 4:1.")
        job_id, evidence_id = uuid.uuid4().hex, uuid.uuid4().hex
        job = dict(job_id=job_id, evidence_id=evidence_id, mode="real", qwen_requested=req.qwen,
                   owner_id=user["id"], inspector=user["name"], part=part, roi=roi, confirmed=req.confirmed,
                   pack="Local review", created=now(), state="QUEUED",
                   stage="Queued", result=None, error=None)
        image.save(IMAGES / f"{evidence_id}.png", compress_level=1)
        with closing(db()) as con:
            prior = con.execute(f"""SELECT body FROM jobs WHERE {OWNER}=? AND
                json_extract(body,'$.part')=? AND json_extract(body,'$.state')='COMPLETED'
                ORDER BY rowid DESC""", (user["id"], part))
            job["repeated_capture"] = effort.repeated(job, IMAGES, (json.loads(row[0]) for row in prior))
        save_job(job)
        app.state.pool.submit(process, job.copy(), image, bounds)
        return job
    except Exception:
        app.state.busy.release()
        raise


@app.get("/vision/jobs/{job_id}")
def get_job(job_id: str, user=Depends(accounts.current)):
    return load_job(job_id, user["id"])


class AssignmentRequest(BaseModel):
    reviewer_id: str | None = Field(..., pattern=r"^[0-9a-f]{32}$")


@app.post("/vision/jobs/{job_id}/reviewer")
def set_reviewer(job_id: str, req: AssignmentRequest, user=Depends(accounts.current)):
    if user["isDemo"]:
        raise HTTPException(403, "A personal account is required")
    with closing(db()) as con, con:
        con.execute("BEGIN IMMEDIATE")
        row = con.execute(f"SELECT body FROM jobs WHERE id=? AND {OWNER}=?", (job_id, user["id"])).fetchone()
        if not row:
            raise HTTPException(404, "Job not found")
        if json.loads(row[0])["state"] != "COMPLETED":
            raise HTTPException(409, "Wait for analysis to finish")
        if req.reviewer_id is None:
            con.execute("DELETE FROM assignments WHERE job_id=?", (job_id,))
            return {"shared": False}
        reviewer = con.execute("SELECT name,role FROM users WHERE id=?", (req.reviewer_id,)).fetchone()
        if not reviewer or reviewer[1] != "Expert Reviewer" or req.reviewer_id == user["id"]:
            raise HTTPException(422, "Use a different Expert Reviewer account code")
        if con.execute("SELECT 1 FROM assignments WHERE job_id=?", (job_id,)).fetchone():
            raise HTTPException(409, "Revoke the current assignment first")
        con.execute("INSERT INTO assignments VALUES (?,?,?)", (job_id, req.reviewer_id, now()))
        return {"shared": True, "name": reviewer[0]}


@app.get("/vision/inspections")
def inspections(user=Depends(accounts.current)):
    with closing(db()) as con:
        con.execute("BEGIN")
        params = {"uid": user["id"]}
        jobs = []
        for body, reviewer in con.execute(
            f"""SELECT jobs.body, users.name FROM jobs
                LEFT JOIN assignments ON assignments.job_id=jobs.id
                LEFT JOIN users ON users.id=assignments.reviewer
                WHERE {ACCESS} ORDER BY json_extract(jobs.body, '$.created') DESC""", params):
            item = json.loads(body)
            item["shared_with_me"] = item.get("owner_id", accounts.GUEST) != user["id"]
            item["assigned_reviewer"] = reviewer
            jobs.append(item)
        notes = con.execute(f"""SELECT job_id, notes.body FROM notes JOIN jobs ON jobs.id=notes.job_id
                                WHERE {ACCESS} ORDER BY notes.rowid""", params).fetchall()
    by_job = {}
    for key, body in notes:
        by_job.setdefault(key, []).append(json.loads(body))
    for job in jobs:
        job["notes"] = by_job.get(job["job_id"], [])
    effort.assess(jobs, IMAGES)
    return jobs


@app.get("/vision/evidence/{evidence_id}")
def evidence(evidence_id: str, user=Depends(accounts.current)):
    with closing(db()) as con:
        row = con.execute(f"SELECT 1 FROM jobs WHERE {ACCESS} AND json_extract(body, '$.evidence_id')=:eid",
                          {"uid": user["id"], "eid": evidence_id}).fetchone()
    if not row:
        raise HTTPException(404, "Image not found")
    path = IMAGES / f"{evidence_id}.png"
    if not evidence_id.isalnum() or not path.is_file():
        raise HTTPException(404, "Image not found")
    return FileResponse(path, media_type="image/png")


@app.post("/vision/notes", status_code=201)
def add_note(req: NoteRequest, user=Depends(accounts.current)):
    job = load_job(req.job_id, user["id"])
    shared = job.get("owner_id", accounts.GUEST) != user["id"]
    if shared and req.kind != "review":
        raise HTTPException(403, "Shared inspections allow written reviews only")
    if job["state"] == "FAILED":
        if req.kind != "review" or req.decision not in ("retake", "follow_up"):
            raise HTTPException(409, "Failed analysis needs follow-up or retake")
    elif job["state"] != "COMPLETED":
        raise HTTPException(409, "Wait until the inspection is complete")
    if req.kind == "note" and req.decision:
        raise HTTPException(400, "Only reviews may include decisions")
    if req.kind == "review" and (req.audio or not req.text.strip()):
        raise HTTPException(400, "A review requires a written note")
    if req.kind not in ("note", "review"):
        raise HTTPException(400, "Unknown note type")
    if req.kind == "review" and req.decision not in ("follow_up", "retake", "reviewed"):
        raise HTTPException(400, "Unknown decision")
    if not req.author.strip() or not (req.text.strip() or req.audio):
        raise HTTPException(400, "Note is empty")

    note_id, mime = uuid.uuid4().hex, None
    if req.audio:
        if req.mime not in ("audio/webm", "audio/mp4", "audio/ogg"):
            raise HTTPException(400, "Unsupported audio type")
        raw = decode(req.audio)
        if len(raw) > 4_194_304:
            raise HTTPException(413, "Recording is too large")
        if not ((req.mime == "audio/webm" and raw.startswith(b"\x1aE\xdf\xa3")) or
                (req.mime == "audio/mp4" and raw[4:8] == b"ftyp") or
                (req.mime == "audio/ogg" and raw.startswith(b"OggS"))):
            raise HTTPException(400, "Invalid recording format")
        (AUDIO / note_id).write_bytes(raw)
        mime = req.mime

    note = {
        "id": note_id, "author": user["name"] if not user["isDemo"] else req.author.strip(),
        "evidence_checked": req.evidence_checked and req.kind == "review" and req.decision == "reviewed",
        "expert": shared, "created": now(),
        "kind": req.kind, "decision": req.decision, "text": req.text.strip(), "mime": mime,
    }
    with closing(db()) as con, con:
        if shared:
            con.execute("BEGIN IMMEDIATE")
            if not con.execute("SELECT 1 FROM assignments WHERE job_id=? AND reviewer=?",
                               (req.job_id, user["id"])).fetchone():
                raise HTTPException(404, "Job not found")
        con.execute("INSERT INTO notes VALUES (?, ?, ?)", (note_id, req.job_id, json.dumps(note)))
    return {"saved": True, "id": note_id}


@app.get("/vision/audio/{note_id}")
def audio(note_id: str, user=Depends(accounts.current)):
    with closing(db()) as con:
        row = con.execute(f"""SELECT notes.body FROM notes JOIN jobs ON jobs.id=notes.job_id
                              WHERE notes.id=:nid AND {ACCESS}""", {"nid": note_id, "uid": user["id"]}).fetchone()
    mime = json.loads(row[0])["mime"] if row else None
    if not mime or not note_id.isalnum() or not (AUDIO / note_id).is_file():
        raise HTTPException(404, "Audio not found")
    return FileResponse(AUDIO / note_id, media_type=mime)



app.mount("/assets", StaticFiles(directory=DIST / "assets", check_dir=False), name="assets")


@app.get("/{path:path}", include_in_schema=False)
def frontend(path: str):
    if path not in ("", "login", "signup", "dashboard", "inspections/new", "history",
                    "reports", "assistant", "effort", "expert-review", "settings", "help"):
        raise HTTPException(404, "Unknown route")
    if not (DIST / "index.html").is_file():
        raise HTTPException(503, "Build the frontend or start Vite on port 5173.")
    return FileResponse(DIST / "index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8766, access_log=False)
