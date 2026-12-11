# Contributing

Thank you for working on Stock Manager. This file explains how changes reach the project. For setup and usage, see the [README](README.md). For releases, see [RELEASING.md](RELEASING.md).

## Branches

- `master` is the released branch. Only tested code is merged here.
- `dev` is the integration branch. Normal work is merged here first.
- Feature branches are named `<issue-number>-short-description`, for example `12-add-barcode-validation`, and are created from `dev`.

## Making a change

1. Open an issue for features, bugs, or decisions that the team needs to agree on. Small fixes can go straight to a pull request.
2. Create a branch from the latest `dev`.
3. Make the change and run the tests locally: `npm test` in `backend/`.
4. Open a pull request into `dev`. Link the issue with `Closes #n` or `Refs #n`.
5. Describe what changed and why, and list the checks you ran. Only tick a check if you actually ran it.

## Commit messages

- Use a short subject line in the imperative mood, for example `Pin postgres image to 15.19`.
- Add a body when the reason is not obvious from the subject.
- Keep one logical change per commit.

## Review

- Every pull request needs at least one approval before merge. Code owners are set in [`.github/CODEOWNERS`](.github/CODEOWNERS).
- The author does not approve their own pull request.
- Reviewers check that the change matches the issue, that the tests pass, and that the documentation is updated when behaviour changes.

## Continuous integration

- CI runs on every pull request and on pushes to `dev` and `master`.
- A pull request can be merged only when CI is green.
- If CI fails, the author fixes it. If the cause is unclear, the author says so in the pull request.

## Merging into master

- Changes reach `master` through a pull request from `dev`, once `dev` is stable.
- The pull request description lists what the release will contain.
- Creating the version tag is a separate step, described in [RELEASING.md](RELEASING.md).

## Roles

| Responsibility | Who | Notes |
| --- | --- | --- |
| Integrates changes into `dev` | [name] | Opens and merges feature pull requests |
| Reviews pull requests | [name] | Required approval, see `CODEOWNERS` |
| Merges `dev` into `mas# Contributing

Thank you for working on Stock Manager. This file explains how changes reach the project. For setup and usage, see the [README](README.md). For releases, see [RELEASING.md](RELEASING.md).

## Branches

- `master` is the released branch. Only tested code is merged here.
- `dev` is the integration branch. Normal work is merged here first.
- Feature branches are named `<issue-number>-short-description`, for example `12-add-barcode-validation`, and are created from `dev`.

## Making a change

1. Open an issue for features, bugs, or decisions that the team needs to agree on. Small fixes can go straight to a pull request.
2. Create a branch from the latest `dev`.
3. Make the change and run the tests locally: `npm test` in `backend/`.
4. Open a pull request into `dev`. Link the issue with `Closes #n` or `Refs #n`.
5. Describe what changed and why, and list the checks you ran. Only tick a check if you actually ran it.

## Commit messages

- Use a short subject line in the imperative mood, for example `Pin postgres image to 15.19`.
- Add a body when the reason is not obvious from the subject.
- Keep one logical change per commit.

## Review

- Every pull request needs at least one approval before merge. Code owners are set in [`.github/CODEOWNERS`](.github/CODEOWNERS).
- The author does not approve their own pull request.
- Reviewers check that the change matches the issue, that the tests pass, and that the documentation is updated when behaviour changes.

## Continuous integration

- CI runs on every pull request and on pushes to `dev` and `master`.
- A pull request can be merged only when CI is green.
- If CI fails, the author fixes it. If the cause is unclear, the author says so in the pull request.

## Merging into master

- Changes reach `master` through a pull request from `dev`, once `dev` is stable.
- The pull request description lists what the release will contain.
- Creating the version tag is a separate step, described in [RELEASING.md](RELEASING.md).

## Roles

| Responsibility | Who | Notes |
| --- | --- | --- |
| Integrates changes into `dev` | [name] | Opens and merges feature pull requests |
| Reviews pull requests | [name] | Required approval, see `CODEOWNERS` |
| Merges `dev` into `master` | [name] | Only when CI is green |
| Responds to a failed pipeline | [name] | Fixes or reverts within [time] |
| Creates version tags and authorizes releases | [name] | Records the decision in the release notes |

## Where things are recorded

- **Changes**: pull requests.
- **Versions**: tags and GitHub Releases.
- **Planning**: the project board.
- **Manual checks**: the release checklist, see [RELEASING.md](RELEASING.md).ter` | [name] | Only when CI is green |
| Responds to a failed pipeline | [name] | Fixes or reverts within [time] |
| Creates version tags and authorizes releases | [name] | Records the decision in the release notes |

## Where things are recorded

- **Changes**: pull requests.
- **Versions**: tags and GitHub Releases.
- **Planning**: the project board.
- **Manual checks**: the release checklist, see [RELEASING.md](RELEASING.md).