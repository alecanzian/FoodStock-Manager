# Verification

This file records what has been tested and what has not. A check is "done" only when there is evidence: a command output, a workflow run, or a link to the release or pull request.

Status: **Done** (evidence linked), **Failed** (with the fix or open issue), **Not done** (planned only).

## Pinning and reproducible builds

| Check | Date | Status | Evidence |
| --- | --- | --- | --- |
| Backend and frontend base images pinned, `npm ci` used in the backend Dockerfile | 2026-12-xx | Done | PR #14 and PR #15 merged, commits `8c25f19`, `a705d4f` |
| PostgreSQL image pinned to `15.19-alpine3.24` | 2026-12-xx | Done | Commit `f95ca14` |
| `npm ci` runs in `backend/` with the committed lockfile | 2026-12-xx | Done (confirm) | Local terminal output |
| `docker compose up --build` starts postgres, backend and frontend | 2026-12-xx | Done | Compose output, postgres healthy |
| Backend `prod` stage builds | 2026-12-xx | Done | Build output |
| Backend `prod` container starts and connects to postgres | 2026-12-xx | Failed, then Done (confirm) | First attempt: password authentication failed because the `.env` values did not match. Retry: confirm |
| `/health` and `/health/db` respond from the `prod` container | 2026-12-xx | Not done (confirm) | |
| Frontend image builds with `.dockerignore` | 2026-12-xx | Done (confirm) | Build output |
| Workflow files pass `actionlint` | 2026-12-xx | Done (confirm) | Command output |

## CI

| Check | Date | Status | Evidence |
| --- | --- | --- | --- |
| CI runs on pull requests (`dev` and `master`) and on pushes | 2026-12-11 | Done | Runs `48752547415` (PR #16), `48752274999` (PR #15), `48752652619` (push to `master`), `48752372958` (push to `dev`), all green |
| CI passes on the commit merged to `master` | 2026-12-11 | Done | Run [48752652619](https://github.com/alecanzian/FoodStock-Manager/actions/runs/48752652619), green |

## Release v0.1.0

| Check | Date | Status | Evidence |
| --- | --- | --- | --- |
| `dev` merged into `master` (PR #16) | 2026-12-11 | Done | Commit `b14b7a2` |
| Annotated tag `v0.1.0` created on the merged commit | 2026-12-11 | Done | Tag on `b14b7a2` |
| Release workflow runs: test, build, release | 2026-12-11 | Done | Run [48753213608](https://github.com/alecanzian/FoodStock-Manager/actions/runs/48753213608), green, 1m27s |
| Release contains `compose.release.yaml` (1.16 KiB) and `digests.txt` (252 B) | 2026-12-11 | Done | [Release v0.1.0](https://github.com/alecanzian/FoodStock-Manager/releases/tag/v0.1.0) |
| Release created by the workflow, not by hand | 2026-12-11 | Done | Release shows `github-actions[bot] released this` |
| Images exist in GHCR with the version tag | 2026-12-11 | Not done (confirm) | |
| `docker pull` by digest from a clean machine | | Not done | |
| `compose.release.yaml` starts the stack from a clean folder | | Not done | Planned in the README Production section |
| Rollback to the previous version | | Not done | |
| Release tested on a fork or test repository | | Not done | The release was run on the main repository |

## Not verified

- Behaviour of `initDb` when the schema changes, which rollback depends on.
- Branch protection: a pull request merge without approval or without green CI is not yet tested as blocked.
- Code owner review: that `CODEOWNERS` requests a review from the other team member on a real pull request.

## Known warnings

- `actions/checkout@v4` and `actions/setup-node@v4` run on Node 20, which GitHub is deprecating. Update to versions that support Node 24.