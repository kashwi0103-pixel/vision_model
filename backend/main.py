"""AutoCheck Pro backend.

Run:  pip install -r requirements.txt
      uvicorn main:app --host 127.0.0.1 --port 8766
"""
import base64
import binascii
import io
import json
import sqlite3
import uuid
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

from fastapi import BackgroundTasks, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from PIL import Image, ImageDraw, ImageOps
from pydantic import BaseModel, Field

DATA = Path(__file__).parent / "data"
IMAGES = DATA / "images"
AUDIO = DATA / "audio"
for folder in (IMAGES, AUDIO):
    folder.mkdir(parents=True, exist_ok=True)
DB = DATA / "app.db"

# Names shown in the app. Change them to match your friend's model.
FAMILY = "demo-family"
PACK = "demo-pack"
PARTS = {"side_panel", "front_mudguard"}


# ---------------------------------------------------------------------------
# MODEL: replace the body of this function with your friend's code.
# ---------------------------------------------------------------------------
def run_model(image: Image.Image, part: str, roi: list[float]) -> dict:
    """image: upright RGB photo. roi: [left, top, right, bottom], each 0 to 1.

    Every box in "observations" is 0 to 1 relative to the FULL image:
    {"finding_id": "F1", "label": "surface_mark_candidate",
     "bbox_original_normalized": [l, t, r, b], "reference_ids": ["REF-1"]}
    """
    # No model yet, so never claim the vehicle is fine.
    return make_result(
        status="insufficient_reference_coverage",
        observations=[],
        action="expert_review",
        reason="model_not_connected",
        version="placeholder",
    )


def make_result(status, observations, action, reason, version) -> dict:
    return {
        "status": status,
        "view": "unverified",
        "quality_reasons": [],
        "observability": "unknown",
        "pipeline_version": version,
        "reference_bank_version": None,
        "observations": observations,
        "next_capture": {"action": action, "reason": reason},
    }


# ---------------------------------------------------------------- storage ---
def db() -> sqlite3.Connection:
    return sqlite3.connect(DB, timeout=10)


with closing(db()) as con, con:
    con.execute("CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, body TEXT)")
    con.execute("CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, job_id TEXT, body TEXT)")


def save_job(job: dict) -> None:
    with closing(db()) as con, con:
        con.execute("INSERT OR REPLACE INTO jobs VALUES (?, ?)", (job["job_id"], json.dumps(job)))


def load_job(job_id: str) -> dict:
    with closing(db()) as con:
        row = con.execute("SELECT body FROM jobs WHERE id = ?", (job_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Job not found")
    return json.loads(row[0])


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


# -------------------------------------------------------------------- app ---
app = FastAPI(title="AutoCheck Pro API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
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


class JobRequest(BaseModel):
    mode: str
    part: str = "side_panel"
    roi: list[float] | None = None
    confirmed: bool = False
    image: str | None = Field(None, max_length=14_000_000)


class NoteRequest(BaseModel):
    job_id: str
    author: str = Field(min_length=1, max_length=80)
    text: str = Field("", max_length=2000)
    kind: str
    decision: str = ""
    audio: str | None = Field(None, max_length=5_600_000)
    mime: str | None = None


def decode(data: str) -> bytes:
    try:
        return base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError):
        raise HTTPException(400, "Invalid file data")


def sample_image() -> Image.Image:
    img = Image.new("RGB", (900, 600), "#d9d9d9")
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((90, 90, 810, 510), radius=60, fill="#f4f4f4", outline="#888", width=4)
    draw.line((360, 260, 430, 290, 470, 340, 540, 360), fill="#555", width=5)
    draw.text((100, 40), "SYNTHETIC TEST IMAGE", fill="#222")
    return img


@app.get("/health")
def health():
    return {"status": "ok", "family": FAMILY, "pack": PACK}


@app.get("/sample.png")
def sample():
    out = io.BytesIO()
    sample_image().save(out, "PNG")
    return Response(out.getvalue(), media_type="image/png")


def process(job_id: str) -> None:
    job = load_job(job_id)
    job.update(state="RUNNING", stage="Analyzing photo")
    save_job(job)
    try:
        if job["mode"] == "synthetic":
            result = make_result(
                status="review_required",
                observations=[{
                    "finding_id": "SAMPLE-1",
                    "label": "crack_like_pattern_candidate",
                    "bbox_original_normalized": [0.38, 0.41, 0.62, 0.62],
                    "reference_ids": ["SAMPLE-REF"],
                }],
                action="expert_review",
                reason="sample_data",
                version="sample",
            )
        else:
            with Image.open(IMAGES / f"{job['evidence_id']}.png") as img:
                result = run_model(img.convert("RGB"), job["part"], job["roi"])
        job.update(state="COMPLETED", stage="Done", result=result)
    except Exception as exc:  # show model crashes in the app
        print(f"Job {job_id} failed: {exc!r}")
        job.update(state="FAILED", stage="Failed", error="Analysis failed. Check the server log.")
    save_job(job)


@app.post("/vision/jobs")
def create_job(req: JobRequest, tasks: BackgroundTasks):
    if req.mode == "synthetic":
        image, part, roi = sample_image(), "side_panel", [0.1, 0.1, 0.9, 0.9]
    elif req.mode == "real":
        roi, part = req.roi, req.part
        if part not in PARTS:
            raise HTTPException(400, "Unsupported part")
        if not req.confirmed or not roi or len(roi) != 4 or not (
            0 <= roi[0] < roi[2] <= 1 and 0 <= roi[1] < roi[3] <= 1
        ):
            raise HTTPException(400, "Confirm a valid region first")
        raw = decode(req.image or "")
        if len(raw) > 10_485_760:
            raise HTTPException(413, "Image is larger than 10 MB")
        try:
            image = Image.open(io.BytesIO(raw))
            if image.format not in ("PNG", "JPEG") or image.width * image.height > 20_000_000:
                raise ValueError
            image = ImageOps.exif_transpose(image).convert("RGB")
        except Exception:
            raise HTTPException(400, "Use a PNG or JPEG under 20 megapixels")
    else:
        raise HTTPException(400, "Unknown mode")

    job_id, evidence_id = uuid.uuid4().hex, uuid.uuid4().hex
    image.save(IMAGES / f"{evidence_id}.png")
    job = {
        "job_id": job_id, "evidence_id": evidence_id, "mode": req.mode,
        "part": part, "roi": roi, "pack": PACK, "created": now(),
        "state": "QUEUED", "stage": "Queued", "error": None, "result": None,
    }
    save_job(job)
    tasks.add_task(process, job_id)
    return job


@app.get("/vision/jobs/{job_id}")
def get_job(job_id: str):
    return load_job(job_id)


@app.get("/vision/inspections")
def inspections():
    with closing(db()) as con:
        jobs = [json.loads(r[0]) for r in con.execute("SELECT body FROM jobs ORDER BY rowid DESC")]
        notes = con.execute("SELECT job_id, body FROM notes ORDER BY rowid").fetchall()
    for job in jobs:
        job["notes"] = [json.loads(body) for job_id, body in notes if job_id == job["job_id"]]
    return jobs


@app.get("/vision/evidence/{evidence_id}")
def evidence(evidence_id: str):
    path = IMAGES / f"{evidence_id}.png"
    if not evidence_id.isalnum() or not path.is_file():
        raise HTTPException(404, "Image not found")
    return FileResponse(path, media_type="image/png")


@app.post("/vision/notes")
def add_note(req: NoteRequest):
    load_job(req.job_id)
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
        (AUDIO / note_id).write_bytes(raw)
        mime = req.mime

    note = {
        "id": note_id, "author": req.author.strip(), "created": now(),
        "kind": req.kind, "decision": req.decision, "text": req.text.strip(), "mime": mime,
    }
    with closing(db()) as con, con:
        con.execute("INSERT INTO notes VALUES (?, ?, ?)", (note_id, req.job_id, json.dumps(note)))
    return {"saved": True}


@app.get("/vision/audio/{note_id}")
def audio(note_id: str):
    with closing(db()) as con:
        row = con.execute("SELECT body FROM notes WHERE id = ?", (note_id,)).fetchone()
    mime = json.loads(row[0])["mime"] if row else None
    if not mime:
        raise HTTPException(404, "Audio not found")
    return FileResponse(AUDIO / note_id, media_type=mime)
