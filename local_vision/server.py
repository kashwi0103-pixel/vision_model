"""Single-laptop inspection preview. Local archive. No public job API."""
from . import records
from base64 import b64decode
from concurrent.futures import ThreadPoolExecutor
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
import mimetypes
from pathlib import Path
import os
import traceback
from .adapter import Localizer, VIEWS
import threading
from urllib.parse import urlsplit
from uuid import uuid4

from PIL import Image, ImageOps
ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "frontend/dist"
HOST = "127.0.0.1:8766"
ORIGINS = {"http://" + HOST, "http://localhost:5173", "http://127.0.0.1:5173"}
JOBS = {}
LOCK = threading.Lock()
POOL = ThreadPoolExecutor(max_workers=1)


def validate(payload, version):
    part, roi = payload["part"], payload["roi"]
    if (payload["mode"] != "real" or payload["save"] is not True
            or payload["localizer"] != version or part not in VIEWS
            or payload["confirmed"] is not True or not isinstance(roi, list) or len(roi) != 4
            or not all(type(v) in (int, float) and 0 <= v <= 1 for v in roi)
            or roi[0] >= roi[2] or roi[1] >= roi[3]):
        raise ValueError
    raw = b64decode(payload["image"], validate=True)
    if len(raw) > 10 * 1024 * 1024:
        raise ValueError
    with Image.open(BytesIO(raw), formats=("PNG", "JPEG")) as source:
        if source.width * source.height > 20_000_000 or getattr(source, "is_animated", False):
            raise ValueError
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.info.clear()
    bounds = tuple(round(v * image.size[i % 2]) for i, v in enumerate(roi))
    width, height = bounds[2] - bounds[0], bounds[3] - bounds[1]
    if min(width, height) < 32 or max(width, height) > 4 * min(width, height):
        raise ValueError
    return part, roi, image, bounds


def process(model, key, image, bounds):
    job = JOBS[key]
    job.update(state="RUNNING", stage="analyzing_selected_region")
    try:
        result = model.inspect(image, job["part"], bounds)
        final = dict(job, state="COMPLETED", result=result, stage="Complete")
        records.finish(final)
        job.update(final)
    except Exception:
        traceback.print_exc()
        job.update(state="FAILED", error="Local analysis failed. Check the worker window.",
                   stage="Analysis failed")
        records.finish(job)


class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def allowed(self):
        return self.headers.get("Host")==HOST and self.headers.get("Origin","http://"+HOST) in ORIGINS

    def send_data(self,data,status=200,mime="application/json"):
        if mime=="application/json":
            data=json.dumps(data,allow_nan=False).encode()
        self.send_response(status)
        if self.allowed():
            self.send_header("Access-Control-Allow-Origin",self.headers.get("Origin","http://"+HOST))
            self.send_header("Access-Control-Allow-Headers","Content-Type")
            self.send_header("Access-Control-Allow-Methods","GET, POST, OPTIONS")
        self.send_header("Content-Type",mime)
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self.send_data({},200 if self.allowed() else 403)

    def do_GET(self):
        if not self.allowed():
            return self.send_data({},403)
        path=urlsplit(self.path).path
        self.connection.settimeout(20)
        if path=="/health":
            return self.send_data(dict(status="ok", family=None, pack=None,
                                       localizer=self.server.model.version, sample=False))
        if path=="/vision/inspections":
            return self.send_data(records.history())
        if path.startswith(("/vision/evidence/","/vision/audio/")):
            media=records.media(path.split("/")[-1],path.startswith("/vision/audio/"))
            if not media:
                return self.send_data({},404)
            return self.send_data(media[0],mime=media[1])
        if path.startswith("/vision/jobs/"):
            job=JOBS.get(path.split("/")[-1]) or records.get_job(path.split("/")[-1])
            return self.send_data(dict(job) if job else {},200 if job else 404)
        file=(DIST/path.lstrip("/")).resolve() if path.startswith("/assets/") else DIST/"index.html"
        if not file.is_relative_to(DIST) or not file.is_file():
            return self.send_data({},404)
        self.send_data(file.read_bytes(),mime=mimetypes.guess_type(file)[0] or "application/octet-stream")

    def do_POST(self):
        if not self.allowed() or self.path not in ("/vision/jobs","/vision/notes") or self.headers.get_content_type()!="application/json":
            return self.send_data({},403)
        try:
            size=int(self.headers["Content-Length"])
            if not 0<size<=14*1024*1024:
                return self.send_data({},413)
            self.connection.settimeout(20)
            payload=json.loads(self.rfile.read(size))
            if self.path=="/vision/notes":
                return self.send_data({"id":records.add_note(payload)},201)
            with LOCK:
                if any(j["state"] in ("RUNNING","QUEUED") for j in JOBS.values()):
                    return self.send_data({"error":"Worker busy. Retry after the current inspection."},409)
                model = self.server.model
                part, roi, image, bounds = validate(payload, model.version)
                if len(JOBS)>=32:
                    JOBS.pop(next(iter(JOBS)))
                key=uuid4().hex
                job=dict(job_id=key,evidence_id=uuid4().hex,state="QUEUED",stage="Queued",
                         mode="real", result=None, error=None, part=part, pack="Local review", roi=roi)
                buf = BytesIO()
                image.save(buf, format="PNG", compress_level=1)
                records.create(job, buf.getvalue())
                JOBS[key] = job
                POOL.submit(process, model, key, image, bounds)
                self.send_data(dict(job),202)
        except (ValueError,KeyError,TypeError,AttributeError,OSError,Image.DecompressionBombError):
            self.send_data({"error":"Use a JPG or PNG and select a region at least 32 pixels wide and tall with aspect ratio up to 4:1."},422)


def main():
    root = os.environ.get("VISION_ENGINE_ROOT", ROOT.parent / "vision-engine")
    with ThreadingHTTPServer(("127.0.0.1", 8766), Handler) as server:
        print("Loading the local vision model. Please wait...", flush=True)
        server.model = Localizer(root, os.environ.get("VISION_POLICY", "V15"))
        records.initialize()
        print("AutoCheck Pro", server.model.version, "http://" + HOST, flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
