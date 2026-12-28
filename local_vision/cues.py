"""Optional, constrained Qwen observations. No changes to the DINO ranking."""
import logging
import os
from pathlib import Path

log = logging.getLogger("uvicorn.error")
MODEL = "Qwen3-VL-4B-Instruct-Q4_K_M"


class CueReader:
    def __init__(self):
        self.ready = False
        if os.getenv("VISION_QWEN", "1") == "0":
            return
        try:
            from vision_engine import qwen
            from eval.qwen_v5 import observe
            if os.getenv("LLAMA_SERVER_PATH"):
                qwen.SERVER = Path(os.environ["LLAMA_SERVER_PATH"]).resolve(strict=True)
            self.ready = all(p.is_file() for p in (qwen.SERVER, qwen.WEIGHTS, qwen.PROJECTOR))
            self.worker = qwen.local_qwen
            self.observe = observe
        except Exception:
            log.exception("Could not configure the optional Qwen reader")

    def annotate(self, image, bounds, result, progress):
        result["qwen"] = {"model": MODEL, "state": "unavailable"}
        if not self.ready:
            return
        try:
            # Use only the confirmed part for both images sent to the vision model.
            part = image.crop(bounds)
            spots = result["observations"]
            cues = []
            progress("Loading Qwen")
            with self.worker(cpu=True, startup_timeout=75) as client:
                for index, spot in enumerate(spots):
                    progress(f"Qwen {index + 1}/{len(spots)}")
                    box = [(v * image.size[i % 2] - bounds[i % 2]) / part.size[i % 2]
                           for i, v in enumerate(spot["bbox_original_normalized"])]
                    answer = self.observe(client, part, [0, 0, 1, 1], box)
                    cues.append({"cue": answer["cue"], "visibility": answer["visibility"]})
        except Exception:
            log.exception("Qwen failed. Keeping the original suggestions for human review.")
            result["qwen"]["state"] = "failed"
            return
        for spot, cue in zip(spots, cues):
            spot["qwen"] = cue
        result["qwen"]["state"] = "completed"
