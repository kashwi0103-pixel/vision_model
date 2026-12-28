"""Private, single-machine job archive. Keep model results separate from human notes."""
import base64
from contextlib import closing, contextmanager
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
from uuid import uuid4

DB = Path(__file__).resolve().parents[1]/"data"/"inspections.sqlite3"


def now():
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def connection():
    DB.parent.mkdir(exist_ok=True, parents=True)
    with closing(sqlite3.connect(DB, timeout=10)) as db, db:
        db.row_factory = sqlite3.Row
        yield db


def initialize():
    with connection() as db:
        db.executescript("""
          CREATE TABLE IF NOT EXISTS jobs (
            id TEXT PRIMARY KEY, evidence TEXT UNIQUE, created TEXT, payload TEXT, image BLOB
          );
          CREATE TABLE IF NOT EXISTS notes (
            id TEXT PRIMARY KEY, job TEXT, created TEXT, kind TEXT, author TEXT,
            decision TEXT, text TEXT, audio BLOB, mime TEXT
          );
          CREATE INDEX IF NOT EXISTS notes_job ON notes(job);
        """)
        for record in db.execute("SELECT id,payload FROM jobs WHERE json_extract(payload,'$.state') IN ('QUEUED','RUNNING')").fetchall():
            job=json.loads(record['payload'])
            job.update(state="FAILED",error="INTERRUPTED",stage="Worker restarted")
            db.execute("UPDATE jobs SET payload=? WHERE id=?", (json.dumps(job), record["id"]))


def create(job, image):
    with connection() as db:
        db.execute("INSERT INTO jobs VALUES(?,?,?,?,?)",
                   (job["job_id"],job["evidence_id"],job.get("created",now()),json.dumps(job),image))


def finish(job):
    with connection() as db:
        db.execute("UPDATE jobs SET payload=? WHERE id=?", (json.dumps(job,allow_nan=False),job["job_id"]))


def history():
    with connection() as db:
        rows = db.execute("SELECT id,created,payload FROM jobs ORDER BY created DESC").fetchall()
        result=[]
        for row in rows:
            events=db.execute("""SELECT id,created,kind,author,decision,text,mime FROM notes
                WHERE job=? ORDER BY created""",(row["id"],)).fetchall()
            result.append(dict(json.loads(row["payload"]),created=row["created"],notes=[dict(e) for e in events]))
        return result


def get_job(key):
    with connection() as db:
        row=db.execute("SELECT payload FROM jobs WHERE id=?",(key,)).fetchone()
        return json.loads(row[0]) if row else None


def media(key, audio=False):
    with connection() as db:
        sql="SELECT audio,mime FROM notes WHERE id=?" if audio else "SELECT image,'image/png' FROM jobs WHERE evidence=?"
        row=db.execute(sql,(key,)).fetchone()
        return tuple(row) if row and row[0] else None


def add_note(payload):
    key=payload["job_id"]
    job=get_job(key)
    if not job or job["state"]!="COMPLETED":
        raise ValueError
    kind,author,text=payload["kind"],payload["author"].strip(),payload["text"].strip()
    if not author or len(author)>80 or len(text)>2000:
        raise ValueError
    decision=payload.get("decision","")
    audio=mime=None
    if kind=="review":
        if decision not in ("reviewed","retake","follow_up") or not text:
            raise ValueError
    elif kind=="note" and not decision:
        if payload.get("audio"):
            audio=base64.b64decode(payload["audio"],validate=True)
            mime=payload["mime"]
            if len(audio)>4*1024*1024 or not (
                (mime=="audio/webm" and audio.startswith(bytes.fromhex("1a45dfa3"))) or
                (mime=="audio/mp4" and audio[4:8]==b"ftyp") or
                (mime=="audio/ogg" and audio.startswith(b"OggS"))):
                raise ValueError
        if not text and not audio:
            raise ValueError
    else:
        raise ValueError
    identifier=uuid4().hex
    with connection() as db:
        db.execute("INSERT INTO notes VALUES(?,?,?,?,?,?,?,?,?)",
                   (identifier,key,now(),kind,author,decision,text,audio,mime))
    return identifier
