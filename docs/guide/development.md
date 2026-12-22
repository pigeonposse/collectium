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

| Script                   | What it does                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `pnpm build`             | Builds every package in dependency order (`core` → `check` → `cli` → `collectium` → `api` → `builder` → presets). |
| `pnpm typecheck`         | Runs `tsc --noEmit` in every package.                                                                             |
| `pnpm test`              | Runs `test:pkgs`, `test:ws-check` and `test:ws-transform` sequentially.                                           |
| `pnpm test:pkgs`         | Runs existing package `check`/`test` scripts (`vitest`, `passWithNoTests`).                                       |
| `pnpm test:ws-check`     | Dovenv workspace structure validation.                                                                            |
| `pnpm test:ws-transform` | Regenerates workspace metadata in memory and checks it.                                                           |
| `pnpm lint`              | Runs `oxlint .`.                                                                                                  |
| `pnpm lint:fix`          | Runs `oxlint --fix .`.                                                                                            |
| `pnpm format`            | Runs Prettier with cache (`--cache`).                                                                             |
| `pnpm format:check`      | Checks formatting without writing.                                                                                |
| `pnpm predocs`           | Runs `dovenv predocs` to regenerate docs from package sources.                                                    |
| `pnpm dev:docs`          | Starts the VitePress documentation dev server.                                                                    |
| `pnpm build-docs`        | Runs `dovenv predocs` and builds the documentation site.                                                          |
| `pnpm security:audit`    | `pnpm audit --prod`.                                                                                              |
| `pnpm security:fix`      | `pnpm audit --fix` followed by `pnpm install --no-frozen-lockfile`.                                               |
| `pnpm verify`            | Typecheck + build + test + lint + format check + production audit.                                                |
| `pnpm build-assets`      | Generates documentation assets with dovenv.                                                                       |
| `pnpm prepare`           | Installs/refreshes Husky hooks.                                                                                   |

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

## How documentation is generated

The documentation site is built with VitePress through Dovenv. Package guides and API references are **generated**; do not edit the generated files under `docs/guide/` directly.

### Sources

| Source                                                        | Output                                                     | Notes                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| `packages/lib/docs/README.md`                                 | shared README content used in root and package `README.md` | Dovenv templates add title, description, install blocks, links and footer. |
| `packages/lib/docs/guide.md`                                  | `docs/guide/index.md`                                      | Introduction page of the docs site.                                        |
| `packages/<pkg>/docs/index.md`                                | `docs/guide/<pkg>/index.md`                                | Hand-written package guide. Create the folder if missing.                  |
| `packages/<pkg>/src/main.ts` + JSDoc                          | `docs/guide/<pkg>/api.md`                                  | Generated with TypeDoc by `dovenv predocs`.                                |
| `docs/guide/development.md`, `security.md`, `contributing.md` | served as-is                                               | Manual guides, linked from the sidebar configured in `.dovenv/main.js`.    |
| `docs/public/`                                                | static public files                                        | Logos, banners, PWA icons, `_headers`, `robots.txt`.                       |

`dovenv predocs` also updates package metadata (`homepage`, `repository`, `license`, `funding`, `bugs`, `author`) from the workspace `package.json`. Make metadata changes in the root `package.json`, not per package.

### Editing the docs

1. Edit the source file (`packages/*/docs/index.md`, `packages/lib/docs/guide.md`, ...).
2. Optionally preview with `pnpm dev:docs`.
3. Regenerate with `pnpm predocs`.
4. Run `pnpm format` and `pnpm format:check`.
5. Validate the build with `pnpm build-docs`.

`pnpm build-docs` runs the `predocs` custom task defined in `.dovenv/main.js` and then the VitePress build. Links are configured with `ignoreDeadLinks: true` because package docs may reference packages before they are built.

### Sidebar and docs configuration

`.dovenv/main.js` configures:

- `pigeonposseMonorepoTheme` with the workspace core metadata from `.dovenv/core.js`.
- `getSidebar()` which auto-generates the reference section from workspace packages.
- Extra manual entries for Development, Security and Contributing guides.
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

### TypeScript

- Every package has strict `tsconfig.json` with `noEmit: true`; `pnpm typecheck` runs `tsc --noEmit` recursively.
- Declarations are generated by `unbuild` / `vite-plugin-dts`, not by `tsc`.
- Package `tsconfig.json` files include `"types": ["node"]` explicitly.

## Development performance notes

- **oxlint** replaces ESLint: native Rust linting is substantially faster and removes the dependency tree.
- **Prettier cache** avoids reformatting unchanged files.
- **API Vite config** only loads `vite-plugin-dts` during builds and skips the Hono dev-server plugin in build mode. The dev server pre-transforms `examples/app.ts` (`server.warmup`) and uses Vite's Oxc transform (`oxc.target`) instead of the deprecated esbuild option.
- **Frozen lockfile** and pnpm's content-addressable store keep installs incremental after the first fetch.
- **Separate `typecheck` script** lets you run fast type checks without producing dist artifacts.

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

- **Config file not found in CLI:** pass an explicit file with extension or ensure `.js`/`.mjs`/`.cjs` exists.
- **Token errors / rate limits:** export `GITHUB_TOKEN` and pass `token: process.env.GITHUB_TOKEN`.
- **SQLite import error:** use Node `22+`.
- **Docs changes missing:** run `pnpm predocs` — `docs/guide/...` files are generated and overwritten by `dovenv predocs`.
- **Stale generated docs / README:** re-run `pnpm predocs`, then `pnpm format`.
