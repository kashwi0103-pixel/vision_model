"""Review-only adapter to the separately installed AutoCheck GPU engine."""
import os
from pathlib import Path
import sys

VIEWS = {"side_panel": "side_closeup", "front_mudguard": "front_closeup"}


class Localizer:
    def __init__(self, root, policy):
        if policy not in ("V14", "V15"):
            raise ValueError("VISION_POLICY must be V14 or V15")
        root = Path(root).resolve(strict=True)
        if not (root / "eval/review_v15.py").is_file():
            raise RuntimeError("Set VISION_ENGINE_ROOT to the installed vision-engine directory")
        self.policy = policy
        self.version = "DINOv2-" + policy
        sys.path.insert(0, str(root))
        os.environ.setdefault("HF_HUB_OFFLINE", "1")
        import torch
        from eval.real_multiscale import Encoder
        from eval.review_v15 import init, propose

        torch.set_num_threads(2)
        device = os.getenv("VISION_DEVICE") or ("cuda" if torch.cuda.is_available() else "cpu")
        if device not in ("cpu", "cuda"):
            raise ValueError("VISION_DEVICE must be cpu or cuda")
        self.encoder = Encoder(device)
        self.models = init(self.encoder.device)
        self.propose = propose

    def inspect(self, image, part, bounds):
        crop = image.crop(bounds)
        response = self.propose(self.encoder, crop, self.models, policy=self.policy)
        boxes = response["review_boxes"]
        if len(boxes) != 3 or response["decision"] is not None:
            raise ValueError("Unexpected model output")
        observations = []
        for rank, box in enumerate(boxes, 1):
            x, y, right, bottom = box
            if not (0 <= x < right <= 1 and 0 <= y < bottom <= 1):
                raise ValueError("Invalid model coordinates")
            mapped = [(bounds[i % 2] + value * crop.size[i % 2]) / image.size[i % 2]
                      for i, value in enumerate(box)]
            observations.append(dict(
                finding_id=f"spot-{rank}", label="review_location",
                bbox_original_normalized=mapped, reference_ids=[],
                requires_human_review=True,
            ))
        return dict(
            status="review_required", pipeline_version=self.version, view=VIEWS[part],
            experimental=True, decision=None, human_review_required=True,
            quality_reasons=[], observability="not_assessed", reference_bank_version=None,
            observations=observations,
            next_capture=dict(action="inspect_highlighted_areas",
                              reason="healthy_surfaces_also_receive_suggestions"),
        )
