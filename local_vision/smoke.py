"""Local end-to-end check with a supplied real photograph and a disposable archive."""
import base64
import json
import os
from pathlib import Path
import sys
import tempfile
import threading
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from . import server, records


def smoke(photo):
    with tempfile.TemporaryDirectory() as temp, server.ThreadingHTTPServer(
        ("127.0.0.1", 0), server.Handler
    ) as httpd:
        host = f"127.0.0.1:{httpd.server_port}"
        server.HOST = host
        server.ORIGINS = {"http://" + host}
        records.DB = Path(temp) / "test.sqlite3"
        records.initialize()
        httpd.model = server.Localizer(os.environ["VISION_ENGINE_ROOT"], os.getenv("VISION_POLICY", "V15"))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()

        def request(path, body=None, raw=False):
            data = json.dumps(body).encode() if body is not None else None
            req = Request("http://" + host + path, data, {"Content-Type": "application/json"})
            with urlopen(req, timeout=15) as response:
                content = response.read()
                return content if raw else json.loads(content)

        try:
            health = request("/health")
            print(health, flush=True)
            roi = [0.125, 0.125, 0.875, 0.875]
            payload = dict(mode="real", save=True, confirmed=True, part="side_panel", roi=roi,
                           localizer=health["localizer"], image=base64.b64encode(photo.read_bytes()).decode())
            for changes in (dict(confirmed=False), dict(roi=[0, 0, 0, 1]), dict(mode="synthetic"),
                            dict(image="bad"), dict(save=False), dict(localizer="wrong")):
                try:
                    request("/vision/jobs", payload | changes)
                except HTTPError as exc:
                    assert exc.code == 422
                else:
                    raise AssertionError(changes)
            assert not request("/vision/inspections")
            for region in (roi, [0, 0, 1, 1]):
                job = request("/vision/jobs", payload | dict(roi=region))
                deadline = time.monotonic() + 120
                while job["state"] in ("QUEUED", "RUNNING"):
                    assert time.monotonic() < deadline
                    time.sleep(.15)
                    job = request("/vision/jobs/" + job["job_id"])
                assert job["state"] == "COMPLETED", job
                result = job["result"]
                assert result["human_review_required"] and result["decision"] is None
                assert len(result["observations"]) == 3
                for obs in result["observations"]:
                    x, y, r, b = obs["bbox_original_normalized"]
                    assert region[0]-.01 <= x < r <= region[2]+.01
                    assert region[1]-.01 <= y < b <= region[3]+.01
                assert request("/vision/evidence/" + job["evidence_id"], raw=True).startswith(b"\x89PNG")
                note = request("/vision/notes", dict(job_id=job["job_id"], author="Smoke check",
                               text="Manual review", kind="review", decision="follow_up"))
                saved = request("/vision/inspections")[0]
                assert saved["result"] == result and saved["notes"][0]["id"] == note["id"]
                print(region, "OK", [x["bbox_original_normalized"] for x in result["observations"]])
        finally:
            httpd.shutdown()


if __name__ == "__main__":
    smoke(Path(sys.argv[1]))
