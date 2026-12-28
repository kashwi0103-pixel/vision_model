"""Validation shared by both local entry points."""
from base64 import b64decode
from io import BytesIO
from PIL import Image, ImageOps
from .adapter import VIEWS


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
