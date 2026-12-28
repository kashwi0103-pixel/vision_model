# AutoCheck Pro · Local photo review

The inspection page runs against a local DINOv2 review worker while the team backend is in development. Upload an authorized two-wheeler photo, choose the part, confirm a region and select **Save & analyze**. Open the saved inspection to review the suggestions, add a note or print a report. Dashboard summary cards and sign-in still use the frontend's demonstration data.

**The three boxes are proposed review locations.** Even an undamaged surface gets suggestions. A human must confirm damage. The local path uses the V15 experimental ranker by default. Set `VISION_POLICY=V14` before starting for the earlier ranking policy. Neither uses Qwen or an approved healthy reference bank.

## Start on Windows

This checkout needs the team's separately installed vision-engine runtime, including its Python environment, eval modules, DINOv2 files, earlier rankers, split metadata and trained V14/V15 heads. Use the existing NVIDIA GPU installation. A Git clone alone contains no model weights, vehicle photos or inspection database.

1. Put this checkout beside the installed `vision-engine` folder, or set `VISION_ENGINE_ROOT` to that folder. The launcher uses its `.venv\Scripts\python.exe` unless you set `VISION_PYTHON`.
2. Double-click **Start Vision.cmd**. The first build needs Node.js and npm if `frontend/dist` is absent. Close any earlier worker using port 8766.
3. Wait for the model name, then open [AutoCheck](http://127.0.0.1:8766/inspections/new). Use Quick Inspector Sign In if asked. The worker badge shows the loaded model. After frontend edits, run `npm.cmd run build` in `frontend` to refresh the built app.

For frontend development run `npm.cmd run dev` in `frontend` with the worker running. Use http://127.0.0.1:5173. The server binds to loopback only. This is a single-user demo without server-side authentication. The archive in `data/inspections.sqlite3` contains submitted photos, review notes and any voice recordings in plaintext. Keep it private. Only upload authorized images. The original project archive is separate.

## Connect the team backend

Set `VITE_VISION_API_URL` in `frontend/.env.local` to the backend base URL without a trailing /vision. Restart Vite or rebuild. Both inspection and records pages use this setting. The older mock service is outside this flow. The backend can import `local_vision.adapter.Localizer` in a serialized GPU worker, load it once per process, and call `inspect(upright_rgb, part, pixel_bounds)`. The return value is the job's result. Keep authentication, permissions and durable storage in the team backend.

| Request | Contract |
| --- | --- |
| GET /health | Return status ok, localizer DINOv2-V15 or DINOv2-V14 and sample false. The worker advertises the localizer only after loading. |
| POST /vision/jobs | JSON with mode real, save and confirmed true, localizer from health, part side_panel or front_mudguard, roi [left, top, right, bottom] in upright normalized coordinates and image as raw JPEG/PNG base64. Returns 202 with job_id, evidence_id, mode, stage and state. Busy returns 409. Invalid requests return 422. |
| GET /vision/jobs/{id} | Poll until COMPLETED with result or FAILED with error. Observations use bbox_original_normalized on the upright full image. |
| GET /vision/inspections | Newest first, with created timestamp and notes. |
| GET /vision/evidence/{id} and /vision/audio/{id} | Upright evidence PNG or recorded note audio. |
| POST /vision/notes | job_id, author, kind, text, decision and optional base64 audio and mime. Review decisions are reviewed, retake or follow_up. |

The worker accepts JPEG or PNG up to 10 MiB and 20 megapixels. Select a region at least 32 pixels on each side with a maximum aspect ratio of 4 to 1. The part name is supplied by the inspector. The model does not verify the part or vehicle identity.

## Verify the real model

From the repo root, with the environment variable set, use PowerShell and an authorized real photo. This check uses an isolated temporary SQLite database and ephemeral loopback port.

```powershell
& "$env:VISION_ENGINE_ROOT\.venv\Scripts\python.exe" -Bu -m local_vision.smoke "C:\path\to\photo.jpg"
```
