# AutoCheck Pro · Photo review

FastAPI serves the React app and runs DINOv2 on CUDA or CPU. Choose a part, upload an authorized photo, confirm a region and select **Save & analyze**. Open the inspection from the dashboard or history. The latest expert review controls the pending, reviewed and retake counts. Field notes preserve the review status. Reports include the original model output and the review history. Use Print / Save PDF to export.

**The three boxes are proposed review locations.** Even an undamaged surface gets suggestions. A human must confirm damage. The local path uses the V15 experimental ranker by default. Set `VISION_POLICY=V14` before starting for the earlier ranking policy. On the final step, **Check all three locations with Qwen** is enabled if the required files are present. This adds a separate visual interpretation to each location. Qwen may mistake glare for damage. It cannot approve a vehicle, move a box or overrule the reviewer. There is no approved healthy reference bank.

### Effort Check

Open **Effort Check** at `/effort`. This pilot checks the documentation of a single part per job. It cannot establish intent, hours worked, physical presence or whether a whole vehicle was inspected. No approved whole-vehicle checklist was supplied.

- Processing jobs stay separate. A retake decision takes priority. Missing or unreadable evidence, invalid part or region, failed analysis or inconsistent output make a case incomplete.
- The saved upright photo must open. Its region follows the upload limits of 32 pixels per side and a maximum 4:1 aspect ratio. The current DINOv2 workflow returns three locations inside that region. Earlier jobs that passed the same confirmation gate may lack the stored confirmation field.
- A later submission with identical decoded pixels, same account, part and pixel region gets a repeat flag. Failed attempts are skipped. New jobs retain the repeat indicator when shared. Historical comparisons use authorized records only. Re-encoded crops or other edits can escape exact matching.
- Use **Review** to follow up or request a retake. For repeat submissions, quality warnings or an unsuccessful requested Qwen check, explicitly acknowledge the issue and explain it in a written review. A missing file or invalid result remains flagged even after a review. Skipping optional Qwen is allowed.
- The latest written review controls the decision. Owners and assigned reviewers can record decisions. Field notes cannot close the review. New captures are separate jobs and retain the earlier case history.
- Completion rate is the number of complete records divided by all real records outside the queue and running states. This includes failed jobs and excludes samples. No rate is displayed when the denominator is zero.

Run `python -m backend.check_effort PATH_TO_REAL_PHOTO` after building the frontend with the model environment active. This check uses a temporary database and real inference.

### Two-account review

1. The reviewer creates an **Expert Reviewer** account on the same server. They copy their reviewer code from **Settings** and give it directly to the inspector.
2. The owner signs in with a personal account, opens the completed inspection from **History**, checks the recipient code and selects **Share inspection**. One expert can be assigned at a time. The code identifies an account. It is not a password or professional credential. Confirm the code with the intended person before sharing.
3. The reviewer opens **Expert Review → Shared with me**. They can read that inspection, photo, notes and recordings and submit a written review. They cannot reassign it or add field notes. Expert reviews show the signed-in reviewer name and an assigned expert label. Owners can still record their own review.
4. **Revoke access** stops future access for that reviewer. Prior reviews stay on the record. Revocation cannot retract a copy someone already viewed or printed. Refresh records or wait for the next update (about 15 seconds). Demo accounts cannot share.

### Runtime handoff

The separate private **AutoCheck-Runtime.zip** extracts to `vision-engine`. It includes the DINOv2 encoder, trained heads, minimal split metadata, inference modules, Qwen3-VL-4B Q4 weights and projector, Windows llama.cpp runtime and a checksum list. Keep it separate from Git and from any web root. It contains no Python environment or inspection database. For another computer use Python 3.11, the appropriate PyTorch 2.9.1 build, then `python -m pip install -r backend/requirements-model.txt`. The launcher supports `VISION_PYTHON` for a non-default interpreter.

- Set `VISION_DEVICE=cpu` or `cuda` to override auto-selection. Qwen uses CPU to avoid contention on a small GPU. It runs in an offline loopback subprocess for one job at a time. Allow extra time for all three locations. Set `VISION_QWEN=0` to disable it.
- For a non-Windows host supply a native llama.cpp `llama-server` compatible with b13722 via `LLAMA_SERVER_PATH`. The packaged Windows executable does not run on Linux. Give the service private write access for temporary logs in the Qwen folder and for the engine's data directories.
- Build the web app with `npm ci` and `npm run build` in `frontend`. Serve the built UI and API from one origin. Use one process and persistent private storage. Do not use a static-only host.
- Local mode is the default. For a private HTTPS pilot behind a reverse proxy set `AUTOCHECK_ORIGIN` to the exact lowercase HTTPS origin without a path or port. Preserve the Host and JSON Content-Length headers. This disables demo access, requires secure cookies and closes registration unless the backend receives a private `AUTOCHECK_REGISTRATION_CODE` of 16–256 characters. Share this code with intended team members only. Unset it and restart to close registration. Use a fresh `AUTOCHECK_DATA_DIR` separate from local test accounts.
- Run `python -m backend.check_access` with the dev dependencies for an in-process check of the restricted mode. It does not create a public endpoint. Before exposing the service, configure TLS, request limits, authentication rate limits, storage encryption, retention and backups at your host. This is a single-worker pilot. Roles are self-selected and the owner controls access per inspection.

## Start on Windows

This checkout needs the team's separately installed vision-engine runtime, including its Python environment, eval modules, DINOv2 files, earlier rankers, split metadata and trained V14/V15 heads. The prepared laptop has the GPU installation. A Git clone alone contains no model weights, vehicle photos or inspection database.

1. Put this checkout beside the installed `vision-engine` folder, or set `VISION_ENGINE_ROOT` to that folder. The launcher uses its `.venv\Scripts\python.exe` unless you set `VISION_PYTHON`.
2. Install the backend dependencies once in that same environment. From the repository root in PowerShell run `uv pip install --python ..\vision-engine\.venv\Scripts\python.exe -r backend/requirements.txt`. Adjust the interpreter path for a custom install. The prepared laptop already has these packages.
3. Double-click **Start Vision.cmd**. The first build needs Node.js and npm if `frontend/dist` is absent. Close any earlier worker using port 8766.
4. Wait for the model name, then open [AutoCheck](http://127.0.0.1:8766/inspections/new). The local preloader opens the shared Quick Inspector workspace automatically. For personal accounts and two-account review, set `VITE_AUTO_DEMO=false` in `frontend/.env.local` and rebuild. Existing signed-in accounts are preserved. The restricted HTTPS configuration still requires login. The worker badge shows the loaded model. After frontend edits, run `npm.cmd run build` in `frontend` to refresh the built app.

## Local data and access

Keep this app on a trusted computer. **Create Account** registers a local email and password. The server stores a salted scrypt password hash. There is no email verification or email recovery service. Old frontend-only profiles have no server account. Each account has a separate archive with explicit per-inspection grants.

**Quick Inspector Sign In** opens a shared demo archive, including any previous FastAPI jobs without an owner. Anyone on the computer can open it. Use only authorized, non-sensitive demo material. Audio notes are recordings. Settings shows live model health and the record count. Help includes capture and review instructions.

FastAPI stores the SQLite database (`app.db`), images and voice recordings unencrypted under `backend/data`. Set `AUTOCHECK_DATA_DIR` before startup to change this location. Keep the directory private and back it up as a unit with the app stopped. The previous standalone worker's `data/inspections.sqlite3` remains separate. There is no automatic import.

## Development

Run `python -m backend.main` from the repo root with the vision environment activated. Use one worker on loopback port 8766. A second concurrent inspection returns 409. On restart unfinished jobs are marked failed so they can be retried. If the model fails to load, history remains available and health returns 503. Check the server log before submitting a new photo.

For hot reload use `npm.cmd ci` and `npm.cmd run dev` in `frontend` and visit http://127.0.0.1:5173. Vite connects to port 8766. The built UI uses its own origin. Override `VITE_VISION_API_URL` in `frontend/.env.local` only for a different compatible API base, omitting the trailing `/vision`. Restart Vite or rebuild after changes.

## API

Keep the HTTP-only cookie returned by the local server for every `/vision` request, including evidence and audio. Use the same hostname for the UI and API. Send JSON with all POST requests. The API uses the session profile for the inspector. Requests without a session return 401. Inaccessible records return 404.

| Request | Contract |
| --- | --- |
| GET /auth/options | Indicates whether demo, registration and invitation codes are enabled. |
| POST /auth/signup | Send name, email, password (8–256 characters) and role (Field Inspector, Expert Reviewer or Hub Supervisor). Include invite when required. Starts a session. |
| POST /auth/login | Send email, password and optional boolean remember. Sessions expire after 12 hours or 30 days with remember enabled. |
| POST /auth/demo | Send `{}` to start a shared Quick Inspector session. |
| GET /auth/me | Current profile. |
| POST /auth/logout | Send `{}` to revoke the current session. |

| Request | Contract |
| --- | --- |
| GET /health | Return status ok, localizer DINOv2-V15 or DINOv2-V14 and sample false. The worker advertises the localizer only after loading. |
| POST /vision/jobs | JSON with mode real, save and confirmed true, localizer from health, part side_panel or front_mudguard, roi [left, top, right, bottom] in upright normalized coordinates and image as raw JPEG/PNG base64. Include optional boolean qwen to request per-location cues. Returns 202 with job_id, evidence_id, mode, stage and state. Busy returns 409. Invalid requests return 422. |
| GET /vision/jobs/{id} | Poll until COMPLETED with result or FAILED with error. Observations use bbox_original_normalized on the upright full image. |
| POST /vision/jobs/{id}/reviewer | Owner only. Send reviewer_id as a 32-character reviewer code to grant access or JSON null to revoke. |
| GET /vision/inspections | Newest first, with created timestamp and notes. |
| GET /vision/evidence/{id} and /vision/audio/{id} | Upright evidence PNG or recorded note audio. |
| POST /vision/notes | job_id, author, kind, text, decision and optional base64 audio and mime. Review decisions are reviewed, retake or follow_up. |

The worker accepts JPEG or PNG up to 10 MiB and 20 megapixels. Select a region at least 32 pixels on each side with a maximum aspect ratio of 4 to 1. The part name is supplied by the inspector. The model does not verify the part or vehicle identity.

## Verify the real model

Run this from the repository root in PowerShell with the model worker stopped to free GPU memory. Use an authorized photo. The test checks account separation, sharing and revocation, sign-in, both parts, Qwen when available, evidence, notes, reviews and restart recovery in a temporary archive.

```powershell
$env:VISION_ENGINE_ROOT = (Resolve-Path ..\vision-engine).Path
$python = "$env:VISION_ENGINE_ROOT\.venv\Scripts\python.exe"
uv pip install --python $python -r backend/requirements-dev.txt
& $python -Bu -m backend.smoke "C:\path\to\photo.jpg"
```
