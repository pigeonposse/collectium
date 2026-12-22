# Security and dependencies

Collectium follows a supply-chain-first dependency policy. This page documents the repository settings, automated updates and manual procedures.

## Dependency policy

- **Committed lockfile:** `pnpm-lock.yaml` is part of the repository. CI installs with `pnpm install --frozen-lockfile`.
- **Semver ranges:** direct dependencies use `~` (patch updates within the same minor), while workspace packages use `workspace:*`.
- **Release age gate:** `minimumReleaseAge: 1440` (24 hours) is set in `pnpm-workspace.yaml`. Newly published versions must have been on the registry for at least one day before pnpm will resolve them, reducing exposure to compromised releases.
- **Build script allow-list:** `allowBuilds` in `pnpm-workspace.yaml` only permits `esbuild`, `sharp` and `workerd`. Any new dependency that needs a lifecycle script must be explicitly allowed after review.
- **Minimal provider dependencies:** `@collectium/core` only requires `zod`. Provider code lives in presets and uses native `fetch` + `fetchWithRetry` instead of SDKs such as Octokit (`@octokit/core` and `matcher` were removed in 1.0). YAML/TOML parsing is scoped to `@collectium/preset-github`.
- **Overrides:** `overrides` in `pnpm-workspace.yaml` pins patched transitive versions for known advisories and replaces the legacy `@dovenv/eslint-config` dependency with the local `.dovenv/stubs/dovenv-eslint-config` stub (no ESLint tree installed). Update advisories with `pnpm audit --fix` and commit the resulting `pnpm-workspace.yaml` and `pnpm-lock.yaml`.
- **Patches:** `.dovenv/patches/` keeps TypeDoc, Dovenv's conversion helper and `openapi-typescript` compatible with TypeScript 7 and minimatch v11. `pnpm audit` (including dev dependencies) is clean with these patches.
- **Release age + policy consideration:** `trustPolicy: no-downgrade` was evaluated, but pnpm rejects the current @dovenv/@structium packages' trust metadata; keep `minimumReleaseAge` and the lockfile review process until upstream publishes refreshed trust metadata.
- **Audit scripts:** `pnpm security:audit` runs `pnpm audit --prod`; `pnpm preinstall` runs it automatically before installs and `pnpm verify` includes it.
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

**Patched tooling:** `typedoc` 0.28.20, `typedoc-plugin-markdown` 4.14.1, `minimatch` 11 and the compatibility patches in `.dovenv/patches/` are verified by `pnpm predocs`, `pnpm build-docs` and `pnpm audit`. Re-run both audits after changing any override or patch.

## Dependabot

`.github/dependabot.yml` enables:

- **npm** version updates every Monday, grouped by ecosystem/tooling:
    - `tooling`: vite, typescript, tsx, oxlint, prettier, @types/node
    - `testing`: @playwright/test, vitest
    - `changesets`: `@changesets/*`
    - `build`: unbuild, vite-plugin-dts, @vite-pwa/assets-generator
    - `github-api`: `@octokit/*`, `@hono/*`, `hono`
    - `presets`: `@dovenv/*`, `@structium/*`, `zod`
- **github-actions** updates every Monday and keeps action SHAs current.
- Major version updates for `typescript` and `vite` are ignored to prevent accidental breaking upgrades; handle those in dedicated migration PRs.

Dependabot **security updates** are enabled in the repository settings (Dependabot alerts + automated security fixes). GitHub's auto-merge is enabled for the repository so patch/security PRs can be merged once CI and dependency review pass. Branch protection on `main` requires the CI, CodeQL, OSV-Scanner and dependency-review checks.

When Dependabot opens a security PR, CI installs with the frozen lockfile, runs tests/build and `pnpm security:audit`.

## Scheduled security patch workflow

`.github/workflows/security-updates.yml` runs weekly (and on demand via `workflow_dispatch`). It:

1. Checks out the repository with the default branch.
2. Installs dependencies using the frozen lockfile.
3. Runs `pnpm audit --fix` followed by `pnpm install --no-frozen-lockfile` to update vulnerable libraries.
4. Runs `pnpm typecheck`, `pnpm build` and `pnpm test:coverage` when changes exist.
5. Commits the updated `pnpm-workspace.yaml`/`pnpm-lock.yaml` (and any package manifests changed by pnpm) on a `chore/security-updates-*` branch and opens a pull request with `gh`.

If there are no fixes, the job exits cleanly without creating a branch. If `minimumReleaseAge` blocks a very recent security release, the workflow will pick it up on a later run once the release is older than 24 hours; for urgent fixes add the package to `minimumReleaseAgeExclude` in the same PR with a justification.

## CI security checks

`.github/workflows/ci.yml` runs on every pull request and on pushes to `main`:

- **Quality matrix (Node 20, 22, 24):** frozen install, typecheck, build, `pnpm test:coverage` with per-package minimum thresholds, and coverage artifact upload.
- **Static job (Node 24):** oxlint, Prettier check, Dovenv workspace checks, documentation build, documentation link validation and `pnpm security:audit`.

The release workflow (`.github/workflows/release.yml`) builds, tests, versions and publishes packages. A manual `.github/workflows/publish-npm.yml` workflow packs and publishes any unpublished version with the npm CLI (with provenance enabled) and includes every published package directory (core, adapters and presets). All workflows pin third-party actions by commit SHA.

## Dependency review and OSV-Scanner

- `.github/workflows/dependency-review.yml` runs on pull requests and fails high-severity dependency changes (`actions/dependency-review-action` v5.0.1).
- `.github/workflows/osv-scanner.yml` uses Google's OSV-Scanner reusable workflows (pinned v2.8.0) for PR diffs and scheduled full scans, uploading SARIF to code scanning.

## CodeQL

`.github/workflows/codeql.yml` runs the CodeQL `security-extended` query pack for JavaScript/TypeScript on pushes to `main`, pull requests and weekly. Alerts are reported in the repository **Security → Code scanning** tab.

## Secrets and tokens

- `NPM_ACCESS_TOKEN` is required by the release workflow and the manual `Publish npm packages` workflow (façade for republishing or recovering a failed release).
- `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are required only by the documentation deployment workflow (Wrangler is pinned to `4.176.2` by the action input; no global install is performed).
- `@collectium/mcp`: tokens are read from server config/environment (`GITHUB_TOKEN`, `GITEA_TOKEN`), never from tool arguments; wrapper results and `list_presets` mask sensitive keys; `check_project` is restricted to configured `checkRoots`; `query_cached_data` and resource roots come only from server configuration; HTTP/SSE binds to `127.0.0.1` by default and supports bearer-token auth. Configure the Gitea URL server-side to avoid SSRF through arbitrary URLs.
- `GITHUB_TOKEN` is provided automatically by GitHub Actions; each workflow declares the minimal `permissions` it needs. `COLLECTIUM_GH_TOKEN` (or any custom token) can be used by consumers' own workflows for private repositories.
- Application code should receive tokens via environment variables (for example `process.env.GITHUB_TOKEN`). Tokens are masked in `debug` output by Collectium.
- Rotate any credential immediately if it is accidentally committed.

## Reporting a vulnerability

Please do not open public issues for security reports. Follow the instructions in [SECURITY.md](https://github.com/pigeonposse/collectium/blob/main/SECURITY.md) or email `dev@pigeonposse.com` with details and reproduction steps.
