"""Run with python -m backend.check_effort PHOTO. Uses an isolated archive."""
import base64
import os
from pathlib import Path
import sys
import tempfile
import time

from fastapi.testclient import TestClient


def check(photo):
    with tempfile.TemporaryDirectory() as folder:
        os.environ["AUTOCHECK_DATA_DIR"] = folder
        from .main import app, DATA, IMAGES, save_job
        assert DATA == Path(folder)
        with TestClient(app, base_url="http://127.0.0.1:8766") as client:
            assert client.get("/effort").status_code == 200
            assert client.get("/vision/inspections").status_code == 401
            assert client.post("/auth/demo", json={}).status_code == 200
            model = client.get("/health").json()["localizer"]
            payload = dict(mode="real", localizer=model, save=True, confirmed=True,
                           part="side_panel", roi=[0,0,1,1],
                           image=base64.b64encode(photo.read_bytes()).decode())

            def run():
                response = client.post("/vision/jobs", json=payload)
                assert response.status_code == 202, response.text
                job = response.json()
                start = time.monotonic()
                while job["state"] in ("QUEUED","RUNNING"):
                    assert time.monotonic()-start < 120
                    time.sleep(.25)
                    job = client.get("/vision/jobs/"+job["job_id"]).json()
                assert job["state"] == "COMPLETED", job
                return job

            def audit(job):
                rows = client.get("/vision/inspections").json()
                return next(r["effort"] for r in rows if r["job_id"] == job["job_id"])

            def note(job, decision, checked=False):
                req = dict(job_id=job["job_id"], kind="review" if decision else "note",
                           text="Inspect the selected side panel", author="Test reviewer",
                           decision=decision, evidence_checked=checked)
                response = client.post("/vision/notes", json=req)
                assert response.status_code == 201, response.text

            first = run()
            assert audit(first)["reasons"] == ["review"]
            note(first, "")
            assert audit(first)["flag"]
            note(first, "follow_up")
            assert audit(first)["reasons"] == ["follow_up"]
            note(first, "reviewed")
            assert audit(first)["status"] == "complete"
            second = run()
            assert "repeat" in audit(second)["reasons"]
            assert not audit(first)["flag"]
            note(second, "reviewed")
            assert audit(second)["reasons"] == ["repeat"]
            note(second, "reviewed", True)
            assert audit(second)["status"] == "complete"
            note(second, "retake")
            assert audit(second)["status"] == "retake"
            print("Pending, field note, follow-up, duplicate, acknowledgement and retake OK")

            image = IMAGES / (first["evidence_id"]+".png")
            moved = image.with_suffix(".away")
            image.rename(moved)
            assert audit(first)["status"] == "incomplete" and "photo" in audit(first)["reasons"]
            moved.rename(image)
            assert audit(first)["status"] == "complete"
            save_job(first | {"roi":[0,0,.001,.001]})
            assert "region" in audit(first)["reasons"]
            save_job(first | {"result":None,"state":"FAILED"})
            assert "failed" in audit(first)["reasons"]
            note(first,"retake")
            assert audit(first)["status"] == "retake"
            print("Missing evidence, restored photo, invalid region and failed job review OK")


if __name__ == "__main__":
    check(Path(sys.argv[1]))
