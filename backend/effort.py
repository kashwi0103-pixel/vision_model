"""Versioned evidence checks for single-part inspections, independent of worker identity."""
from functools import lru_cache
from hashlib import sha256
from PIL import Image
from local_vision.adapter import VIEWS


@lru_cache(maxsize=2048)
def _read_photo(path, size, modified, changed):
    # Stat fields invalidate the cache when a file is replaced. Never cache pixels.
    with Image.open(path, formats=("PNG",)) as im:
        if im.width * im.height > 20_000_000 or im.is_animated:
            raise ValueError("Unsupported evidence")
        im.load()
        fingerprint = sha256(str(im.size).encode())
        fingerprint.update(im.convert("RGB").tobytes())
        return im.size, fingerprint.digest()


def photo(folder, key):
    if not isinstance(key, str) or not key.isalnum():
        return None, None
    path = folder / (key + ".png")
    try:
        stat = path.stat()
        return _read_photo(path, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns)
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
        return None, None


def valid_box(values):
    return (isinstance(values, list) and len(values) == 4
            and all(type(v) in (float, int) and 0 <= v <= 1 for v in values)
            and values[0] < values[2] and values[1] < values[3])


def region(roi, size):
    if not size or not valid_box(roi):
        return None
    box = tuple(round(v * size[i % 2]) for i, v in enumerate(roi))
    w, h = box[2] - box[0], box[3] - box[1]
    if min(w, h) >= 32 and max(w, h) <= 4 * min(w, h):
        return box


def valid_result(result, part, size, box):
    if not isinstance(result, dict) or not result.get("pipeline_version"):
        return False
    if result.get("view") != VIEWS.get(part):
        return False
    spots = result.get("observations")
    if not isinstance(spots, list) or len(spots) != 3:
        return False
    for spot in spots:
        if not isinstance(spot, dict) or not valid_box(spot.get("bbox_original_normalized")):
            return False
        if box:
            x, y, r, b = [v * size[i % 2] for i, v in enumerate(spot["bbox_original_normalized"])]
            if x < box[0]-.001 or y < box[1]-.001 or r > box[2]+.001 or b > box[3]+.001:
                return False
    return True


def repeated(job, folder, prior):
    size, digest = photo(folder, job["evidence_id"])
    box = region(job["roi"], size)
    if not box:
        return False
    for old in prior:
        if old.get("mode") == "real" and region(old.get("roi"), size) == box:
            if photo(folder, old.get("evidence_id"))[1] == digest:
                return True
    return False


def classify(job, folder, seen):
    state = job.get("state")
    if job.get("mode") != "real":
        return None
    if state in ("RUNNING", "QUEUED"):
        return dict(status="processing", reasons=["processing"], flag=False)
    reasons = []
    size, digest = photo(folder, job.get("evidence_id"))
    part = job.get("part")
    if not size:
        reasons.append("photo")
    if part not in VIEWS:
        reasons.append("part")
    box = region(job.get("roi"), size)
    if not valid_box(job.get("roi")) or (size and not box) or job.get("confirmed") is False:
        reasons.append("region")
    result = job.get("result")
    if state != "COMPLETED":
        reasons.append("failed")
    elif not valid_result(result, part, size, box):
        reasons.append("result")
    incomplete = bool(reasons)
    checks = []
    if box and part in VIEWS and state == "COMPLETED":
        key = (job.get("owner_id"), digest, part, box)
        if job.get("repeated_capture") or key in seen:
            checks.append("repeat")
        if not incomplete:
            seen.add(key)
    if isinstance(result, dict):
        if result.get("quality_reasons") or result.get("status") in ("recapture", "retake_required"):
            checks.append("quality")
        if job.get("qwen_requested") and (result.get("qwen") or {}).get("state") != "completed":
            checks.append("qwen")
    latest = next((n for n in reversed(job.get("notes", [])) if n.get("kind") == "review"), {})
    decision = latest.get("decision")
    if decision == "retake":
        reasons.append("retake")
    elif decision == "follow_up":
        reasons.append("follow_up")
    elif state == "COMPLETED" and (decision != "reviewed" or
            not all(str(latest.get(k) or "").strip() for k in ("author","text","created"))):
        reasons.append("review")
    acknowledged = decision == "reviewed" and latest.get("evidence_checked") is True
    if not acknowledged:
        reasons.extend(checks)
    if decision == "retake":
        status = "retake"
    elif incomplete:
        status = "incomplete"
    elif reasons:
        status = "review"
    else:
        status = "complete"
    return dict(status=status, reasons=reasons, flag=bool(reasons),
                acknowledged=checks if acknowledged else [])


def assess(jobs, folder):
    # Only compare records in this authorized response. A failed retry is not a duplicate.
    seen = set()
    for job in sorted(jobs, key=lambda j: (j.get("created",""), j["job_id"])):
        job["effort"] = classify(job, folder, seen)
