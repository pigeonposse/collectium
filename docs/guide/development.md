# Development with Dovenv

Collectium is a pnpm monorepo whose developer tooling is orchestrated by [`dovenv`](https://dovenv.pigeonposse.com) and `@dovenv/theme-pigeonposse`. Dovenv reads the workspace configuration in `.dovenv/`, discovers packages in `packages/*` and `packages/preset/*`, generates package documentation and exposes the workspace commands used below.

## Requirements

- Node.js `>=20`
- pnpm `12.x` (pinned in `package.json` with `packageManager`)

## Install

```bash
pnpm install
```

`prepare` configures Husky hooks through `dovenv git husky`. The pre-commit hook runs `dovenv lint staged`, which is configured in `.dovenv/main.js` to run **oxlint** and **Prettier** only on staged files. The commit-msg hook validates Conventional Commits through commitlint. In CI and for reproducible installs use:

```bash
pnpm install --frozen-lockfile
```

## Scripts

| Script                   | What it does                                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm build`             | Builds every package in dependency order (`core` → `check` → `cli` → `collectium` → `api` → `builder` → presets sequentially → `mcp`). |
| `pnpm typecheck`         | Runs `tsc --noEmit` in every package.                                                                                                  |
| `pnpm test`              | Runs `test:pkgs`, `test:ws-check` and `test:ws-transform` sequentially.                                                                |
| `pnpm test:pkgs`         | Runs package `test` scripts (`vitest`) across core, adapters and presets.                                                              |
| `pnpm test:ws-check`     | Dovenv workspace structure validation.                                                                                                 |
| `pnpm test:ws-transform` | Regenerates workspace metadata in memory and checks it.                                                                                |
| `pnpm lint`              | Runs `oxlint .`.                                                                                                                       |
| `pnpm lint:fix`          | Runs `oxlint --fix .`.                                                                                                                 |
| `pnpm format`            | Runs Prettier with cache (`--cache`).                                                                                                  |
| `pnpm format:check`      | Checks formatting without writing.                                                                                                     |
| `pnpm predocs`           | Runs `dovenv predocs` to regenerate docs from package sources.                                                                         |
| `pnpm dev` / `dev:docs`  | Starts the VitePress documentation dev server.                                                                                         |
| `pnpm build-docs`        | Runs `dovenv predocs` and builds the documentation site.                                                                               |
| `pnpm docs:links`        | Validates internal Markdown links and generated doc assets.                                                                            |
| `pnpm security:audit`    | `pnpm audit --prod`.                                                                                                                   |
| `pnpm security:fix`      | `pnpm audit --fix` followed by `pnpm install --no-frozen-lockfile`.                                                                    |
| `pnpm verify`            | Typecheck + build + coverage + lint + format check + docs links + production audit.                                                    |
| `pnpm build-assets`      | Generates documentation assets with dovenv.                                                                                            |
| `pnpm preinstall`        | Runs `pnpm run security:audit` (`pnpm audit --prod`) before installs.                                                                  |
| `pnpm prepare`           | Installs/refreshes Husky hooks.                                                                                                        |

Per-package development:

```bash
pnpm --filter @collectium/api dev        # Vite dev server (port 1312)
pnpm --filter @collectium/core dev       # runs examples/main.ts with tsx
pnpm --filter collectium dev             # runs examples/main.ts with tsx
pnpm --filter @collectium/builder dev    # runs examples/main.ts with tsx
pnpm --filter @collectium/check dev      # runs examples/main.ts with tsx
pnpm --filter @collectium/preset-github dev
pnpm --filter @collectium/cli dev
```

Hot-reload/watch mode:

```bash
pnpm --filter @collectium/core dev:watch
pnpm --filter @collectium/api dev:watch
pnpm --filter @collectium/cli dev:watch
pnpm --filter @collectium/preset-github dev:watch
```

`pnpm dev` at the repository root starts the documentation dev server.

## How documentation is generated

The documentation site is built with VitePress through Dovenv. Package guides and API references are **generated**; do not edit the generated files under `docs/guide/` directly.

### Sources

| Source                                                                       | Output                                                     | Notes                                                                      |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| `packages/lib/docs/README.md`                                                | shared README content used in root and package `README.md` | Dovenv templates add title, description, install blocks, links and footer. |
| `packages/lib/docs/guide.md`                                                 | `docs/guide/index.md`                                      | Introduction page of the docs site.                                        |
| `packages/<pkg>/docs/index.md`                                               | `docs/guide/<pkg>/index.md`                                | Hand-written package guide. Create the folder if missing.                  |
| `packages/<pkg>/src/main.ts` + JSDoc                                         | `docs/guide/<pkg>/api.md`                                  | Generated with TypeDoc by `dovenv predocs`.                                |
| `docs/guide/development.md`, `security.md`, `contributing.md`, `examples.md` | served as-is                                               | Manual guides, linked from the sidebar configured in `.dovenv/main.js`.    |
| `docs/public/`                                                               | static public files                                        | Logos, banners, PWA icons, `_headers`, `robots.txt`.                       |

`dovenv predocs` also updates package metadata (`homepage`, `repository`, `license`, `funding`, `bugs`, `author`) from the workspace `package.json`. Make metadata changes in the root `package.json`, not per package.

### Editing the docs

1. Edit the source file (`packages/*/docs/index.md`, `packages/lib/docs/guide.md`, ...).
2. Optionally preview with `pnpm dev:docs`.
3. Regenerate with `pnpm predocs`.
4. Run `pnpm format` and `pnpm format:check`.
5. Validate the build with `pnpm build-docs` and `pnpm docs:links`.

`pnpm build-docs` runs the `predocs` custom task defined in `.dovenv/main.js` and then the VitePress build. Links are configured with `ignoreDeadLinks: true` because package docs may reference packages before they are built; `pnpm docs:links` performs a deterministic local check of internal links, anchors targets and static assets.

### Sidebar and docs configuration

`.dovenv/main.js` configures:

- `pigeonposseMonorepoTheme` with the workspace core metadata from `.dovenv/core.js`.
- `getSidebar()` which auto-generates the reference section from workspace packages.
- Extra manual entries for Examples, Development, Security and Contributing guides.
- VitePress outline depth `[2, 3]` and PWA manifest icons.
- `llms` output hostname from `package.json` `extra.docsURL`.
- Custom commit scopes used by the Dovenv commit workflow.

## Code quality

### oxlint

- Configuration: `oxlintrc.json` (extends `recommended`, `no-unused-vars` as warning, `no-console` disabled for the CLI output).
- Fast native linter; replaces the previous ESLint setup.
- Run `pnpm lint` or `pnpm lint:fix`. VS Code uses the `oxc.oxc-vscode` extension (`source.fixAll.oxc` on save).

### Prettier

- Configuration: `.prettierrc` — tabs (`tabWidth: 4`), single quotes, no semicolons, trailing commas, print width 120.
- Ignore file: `.prettierignore` (dist, build, generated docs, lockfiles, changelogs...).
- Scripts use `--cache` (`.prettiercache` is gitignored) to skip unchanged files and speed up repeated runs.

### Tests and coverage

Each package uses Vitest (`vitest run src`) with real unit tests for the generic core, fetch retries, hooks, pagination, validation, CLI config loading, API adapters, GitHub/npm/Docker Hub/Packagist/PyPI/crates.io/WordPress presets and builders. `pnpm test:coverage` extends V8 coverage and enforces minimum thresholds per package (configured in each `package.json`); the matrix CI uploads coverage artifacts and fails if a threshold drops.

### pnpm patches and stubs

To keep dev tooling secure and compatible without forking packages:

- `.dovenv/stubs/dovenv-eslint-config` is wired through `overrides` as `@dovenv/eslint-config` so the legacy ESLint dependency tree is not installed (the repository lints with oxlint).
- `.dovenv/patches/typedoc@0.28.20.patch` lets TypeDoc 0.28 use the TypeScript 6 compatibility API and the minimatch v11 API.
- `.dovenv/patches/@dovenv__convert@1.6.2.patch` adapts Dovenv's conversion helper to TypeDoc 0.28's `pages` API and markdown output.
- `.dovenv/patches/openapi-typescript@7.13.0.patch` makes `openapi-typescript` use `@typescript/typescript6` under TypeScript 7.

Run `pnpm install` after changing any patch. Patches are part of the lockfile (`patchedDependencies`) and must be reviewed like code.

### TypeScript

- Every package has strict `tsconfig.json` with `noEmit: true`; `pnpm typecheck` runs `tsc --noEmit` recursively.
- Declarations are generated by `unbuild` / `vite-plugin-dts`, not by `tsc`.
- Package `tsconfig.json` files include `"types": ["node"]` explicitly.
- TypeScript 7 does not ship the legacy compiler API; `@typescript/typescript6` is installed for `rollup-plugin-dts`, TypeDoc and OpenAPI tooling, and the required pnpm patches are documented below.

## Development performance notes

- **oxlint** replaces ESLint: native Rust linting is substantially faster and removes the dependency tree.
- **Prettier cache** avoids reformatting unchanged files.
- **API Vite config** only loads `vite-plugin-dts` during builds and skips the Hono dev-server plugin in build mode. The dev server pre-transforms `examples/app.ts` (`server.warmup`) and uses Vite's Oxc transform (`oxc.target`) instead of the deprecated esbuild option.
- **Frozen lockfile** and pnpm's content-addressable store keep installs incremental after the first fetch.
- **Separate `typecheck` script** lets you run fast type checks without producing dist artifacts.

## CI and repository automation

- `.github/workflows/ci.yml`: Node 20/22/24 matrix (typecheck, build, `test:coverage`, coverage artifacts) plus static job (oxlint, Prettier check, workspace checks, docs build, docs links and production audit).
- `.github/workflows/codeql.yml`: CodeQL `security-extended` analysis.
- `.github/workflows/osv-scanner.yml`: OSV-Scanner PR and scheduled scans with SARIF upload.
- `.github/workflows/dependency-review.yml`: blocks high-severity dependency changes in pull requests.
- `.github/workflows/security-updates.yml`: weekly `pnpm audit --fix` pull requests.
- `.github/workflows/release.yml` and `release-docs.yml`: Changesets publishing and documentation deployment.
- `.github/workflows/publish-npm.yml`: manual recovery/republish workflow that packs packages and publishes unpublished versions with the npm CLI.
- All third-party GitHub Actions are pinned to commit SHAs; Dependabot updates them weekly.
- Repository settings enabled in GitHub: Dependabot alerts, Dependabot security updates, allowed auto-merge and branch protection for `main` (see the Security guide).

## Releases and versioning

- Versions across all `@collectium/*` packages and `collectium` are kept in lockstep by the Changesets `fixed` group (`.changeset/config.json`).
- Add a changeset for every user-visible change:

```bash
pnpm exec changeset
```

or create a markdown file in `.changeset/` manually:

```md
---
'@collectium/core': patch
'@collectium/api': patch
---

Description of the change.
```

- Dovenv wraps Changesets for versioning: `pnpm exec dovenv pkg version` (equivalent to `changeset version`). Release publishing and GitHub release creation are handled by `.github/workflows/release.yml`.

## Troubleshooting

- **Config file not found in CLI:** pass an explicit file with extension or ensure `.ts`/`.mts`/`.cts`/`.js`/`.mjs`/`.cjs` exists.
- **Token errors / rate limits:** export `GITHUB_TOKEN` and pass `token: process.env.GITHUB_TOKEN`.
- **SQLite import error:** use Node `22+`.
- **Docs changes missing:** run `pnpm predocs` — `docs/guide/...` files are generated and overwritten by `dovenv predocs`.
- **Stale generated docs / README:** re-run `pnpm predocs`, then `pnpm format`.
