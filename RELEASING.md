# Releasing

This document describes how a change reaches users as a versioned release.

## Versioning

Versions follow [Semantic Versioning](https://semver.org): `vMAJOR.MINOR.PATCH`, for example `v0.1.0`.

- While the major version is `0`, the interface and the compose setup may change between minor versions. Breaking changes are announced in the release notes.
- `v1.0.0` will be used once the API and the compose file are considered stable.

## What a release contains

Pushing a tag `vX.Y.Z` runs `.github/workflows/release.yml`, which:

1. Runs the tests by calling `ci.yml`.
2. Builds and pushes two images to GHCR, tagged `X.Y.Z`:
   - `ghcr.io/<owner>/<repo>-backend` (the `prod` stage of `backend/Dockerfile`)
   - `ghcr.io/<owner>/<repo>-frontend`
3. Creates the GitHub Release with:
   - `compose.release.yaml`, with the images pinned by digest
   - `digests.txt`, listing the digest of each image

The release is created as a draft and published only after all files are attached. A failed run therefore leaves no visible release.

## Roles

| Step | Responsible | Notes |
| --- | --- | --- |
| Integrates changes into `dev` | [name] | Opens pull requests from feature branches |
| Reviews pull requests | [name] | Required approval before merge (see `CODEOWNERS`) |
| Merges `dev` into `master` | [name] | Only when CI is green |
| Creates the version tag | [name] | Decides when a version is ready |
| Responds to a failed pipeline | [name] | Fixes or reverts within [time] |
| Authorizes the release | [name] | Confirms the release notes and the verification log |

## How to release

1. Merge `dev` into `master` through a pull request. Wait for CI to pass.
2. Check [VERIFICATION.md](VERIFICATION.md) and update it with what was tested for this version.
3. Update the local `master` and create the annotated tag on the merged commit:

   ```bash
   git checkout master
   git pull
   git tag -a vX.Y.Z -m "Short description"
   git push origin vX.Y.Z
   ```

4. Wait for the Release workflow to finish. Check that the release page lists `compose.release.yaml` and `digests.txt`.
5. Test the release as described in the README's Production section, on a machine without the dev stack.
6. Make the GHCR packages public if other people should pull them.

## Rolling back

To go back to a previous version, run the previous release's `compose.release.yaml` (see the README's Production section). Images are pinned by digest, so the old version still exists in GHCR.

Database changes are the risk. Before rolling back, check how `initDb` handles the `products` table in `backend/src/app.ts`: if it changes the schema, the older backend may not work with the newer data. Record any schema change in the release notes.

## When a release fails

- **Tests fail:** the release job does not start. Fix the problem on `dev` through a pull request, then create a new tag. Do not reuse the failed version number.
- **Build or push fails:** no release is published. Fix the problem and tag the next version, for example `v0.1.1`.
- **The release is wrong after publishing:** do not overwrite the tag. Create a new patch version and mark the bad release as a pre-release or delete it.

If images were pushed for a failed run, delete them from the GHCR package page before tagging the same version again.

## Verification

Each release lists the checks that were run and the checks that were not, in [VERIFICATION.md](VERIFICATION.md). Link to the workflow run that produced the release.

## Release strategy

We do not deploy the application to a server or to users automatically yet. Users run the release themselves, from `compose.release.yaml`, so there is no environment we control to deploy to. When we do deploy to a server, our approach will be to publish the same pinned images to that server and start them with the same compose file, so that what we test is what runs there. We will use a **Canary release**: expose a selected cohort, observe, then expand or pause. Only after the checks in [VERIFICATION.md](VERIFICATION.md) pass. Until then, the release strategy below describes how versions reach users today.