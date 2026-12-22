# Security and dependencies

Collectium follows a supply-chain-first dependency policy. This page documents the repository settings, automated updates and manual procedures.

## Dependency policy

- **Committed lockfile:** `pnpm-lock.yaml` is part of the repository. CI installs with `pnpm install --frozen-lockfile`.
- **Semver ranges:** direct dependencies use `~` (patch updates within the same minor), while workspace packages use `workspace:*`.
- **Release age gate:** `minimumReleaseAge: 1440` (24 hours) is set in `pnpm-workspace.yaml`. Newly published versions must have been on the registry for at least one day before pnpm will resolve them, reducing exposure to compromised releases.
- **Build script allow-list:** `allowBuilds` in `pnpm-workspace.yaml` only permits `esbuild`, `sharp` and `workerd`. Any new dependency that needs a lifecycle script must be explicitly allowed after review.
- **Overrides:** `overrides` in `pnpm-workspace.yaml` pins patched transitive versions for known advisories. Update them with `pnpm audit --fix` and commit the resulting `pnpm-workspace.yaml` and `pnpm-lock.yaml`.
- **Audit scripts:** `pnpm security:audit` runs `pnpm audit --prod`; `pnpm verify` includes it.
- **No secrets in the repository:** GitHub tokens, API keys and credentials must come from environment variables or GitHub Secrets. Never commit `.env` files (they are gitignored).

## Checking vulnerabilities

```bash
pnpm audit              # all dependencies (including dev)
pnpm audit --prod       # production dependencies only
pnpm security:audit     # same as pnpm audit --prod
```

If an advisory is reported:

1. Check whether a safe update exists in the current major.
2. Prefer updating the direct dependency (within `~`/current major).
3. For transitive dependencies, run `pnpm audit --fix` (adds `overrides` to `pnpm-workspace.yaml` and updates the lockfile) and inspect the diff.
4. Run `pnpm verify` and `pnpm build` to validate the override does not break runtime or types.
5. Add a changeset when the dependency change is user visible.

`pnpm audit --fix` uses the `override` strategy by default. `pnpm audit --fix=update` can be used to re-resolve ranges through normal dependency updates instead.

> **Known dev-only advisory:** `dovenv predocs` uses `typedoc@0.26.11` (pinned by `@dovenv/convert`), which requires the `minimatch` v9 API. The `typedoc>minimatch` scoped override keeps that tooling working. `pnpm audit --prod` is clean; `pnpm audit` (including dev) may report minimatch advisories from this documentation tooling until Dovenv upgrades TypeDoc. Do not replace it with a global minimatch override: it breaks `dovenv predocs`.

## Dependabot

`.github/dependabot.yml` enables:

- **npm** version updates every Monday, grouped by ecosystem/tooling:
    - `tooling`: vite, typescript, tsx, oxlint, prettier, @types/node
    - `testing`: @playwright/test, vitest
    - `changesets`: @changesets/*
    - `build`: unbuild, vite-plugin-dts, @vite-pwa/assets-generator
    - `github-api`: @octokit/_, @hono/_
    - `presets`: @dovenv/_, @structium/_
- **github-actions** updates every Monday.
- Major version updates for `typescript` and `vite` are ignored to prevent accidental breaking upgrades; handle those in dedicated migration PRs.

Dependabot **security updates** are an independent repository setting:

1. Open the GitHub repository → **Settings → Code security**.
2. Enable **Dependabot alerts** and **Dependabot security updates**.
3. (Optional) Enable **Dependabot auto-merge** for patch updates once the required checks are in place.
4. Ensure branch protection requires the CI workflow (`.github/workflows/ci.yml`) before merging.

When Dependabot opens a security PR, CI installs with the frozen lockfile, runs tests/build and `pnpm security:audit`.

## Scheduled security patch workflow

`.github/workflows/security-updates.yml` runs weekly (and on demand via `workflow_dispatch`). It:

1. Checks out the repository with the default branch.
2. Installs dependencies using the frozen lockfile.
3. Runs `pnpm audit --fix` followed by `pnpm install --no-frozen-lockfile` to update vulnerable libraries.
4. Runs `pnpm build` and `pnpm test` (plus typecheck if the audit produced changes).
5. Commits the updated `pnpm-workspace.yaml`/`pnpm-lock.yaml` (and any package manifests changed by pnpm) on a `chore/security-updates-*` branch and opens a pull request with `gh`.

If there are no fixes, the job exits cleanly without creating a branch. If `minimumReleaseAge` blocks a very recent security release, the workflow will pick it up on a later run once the release is older than 24 hours; for urgent fixes add the package to `minimumReleaseAgeExclude` in the same PR with a justification.

## CI security checks

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`:

- `pnpm install --frozen-lockfile`
- `pnpm typecheck`
- `pnpm build`
- `pnpm test`
- `pnpm lint`
- `pnpm format:check`
- `pnpm security:audit`

The existing release workflow (`.github/workflows/release.yml`) also builds and tests on pull requests on macOS.

## CodeQL

`.github/workflows/codeql.yml` runs the CodeQL `security-extended` query pack for JavaScript/TypeScript on pushes to `main`, pull requests and weekly. Alerts are reported in the repository **Security → Code scanning** tab.

## Secrets and tokens

- `NPM_ACCESS_TOKEN` is required by the release workflow only.
- `GITHUB_TOKEN` is provided automatically by GitHub Actions; grant the minimum permissions needed in workflow `permissions` blocks.
- Application code should receive tokens via environment variables (for example `process.env.GITHUB_TOKEN`). Tokens are masked in `debug` output by Collectium.
- Rotate any credential immediately if it is accidentally committed.

## Reporting a vulnerability

Please do not open public issues for security reports. Follow the instructions in [SECURITY.md](https://github.com/pigeonposse/collectium/blob/main/SECURITY.md) or email `dev@pigeonposse.com` with details and reproduction steps.
