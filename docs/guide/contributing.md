# Contributing

Thanks for your interest in contributing to Collectium.

## Getting started

```bash
git clone https://github.com/pigeonposse/collectium.git
cd collectium
pnpm install
pnpm build
pnpm test
```

Requirements: Node.js `>=20`, pnpm `12.x`.

## Workflow

1. Create a branch from `main`.
2. Make focused changes with tests and documentation.
3. Run `pnpm verify` (includes coverage thresholds and documentation link checks) and `pnpm predocs` (when docs sources change).
4. Add a changeset if the change is visible to package consumers.
5. Open a pull request using Conventional Commits for the title.

## Commit conventions

Use Conventional Commits:

- `feat: ...` — new feature
- `fix: ...` — bug fix
- `docs: ...` — documentation only
- `refactor: ...` — internal restructuring without behaviour change
- `perf: ...` — performance improvement
- `build: ...` / `chore: ...` — dependencies, tooling, workspace
- `test: ...` — tests only
- `ci: ...` — CI workflows

Scopes follow the workspace (`packages`, `core`, `env`, `all`, plus package-specific scopes configured in `.dovenv/main.js`).

## Code style

- **Formatting:** Prettier (`pnpm format`). Tabs of 4 spaces, single quotes, no semicolons, trailing commas, print width 120.
- **Linting:** oxlint (`pnpm lint`). Keep `no-unused-vars` warnings clean; avoid adding new warnings.
- **Types:** strict TypeScript. Run `pnpm typecheck` before opening a PR.
- **Imports:** prefer `node:` prefixes for built-in modules.
- **Public APIs:** add JSDoc comments; `dovenv predocs` turns them into API documentation.

## Documentation

Documentation is built with Dovenv/VitePress. Edit the sources, not generated files:

- `packages/<pkg>/docs/index.md` — package guide.
- `packages/lib/docs/guide.md` — documentation landing page.
- `packages/lib/docs/README.md` — shared README content.
- `docs/guide/development.md`, `security.md`, `contributing.md` — manual guides.
- JSDoc in source files — generated API reference pages.

Then run:

```bash
pnpm predocs
pnpm format
pnpm build-docs
```

See [Development with Dovenv](/guide/development) for details.

## Changesets and releases

All public packages are versioned together as a fixed group. Create a changeset for every user-visible change:

```bash
pnpm exec changeset
```

Choose `patch`, `minor` or `major` for the affected packages. In this repository, dependency and tooling updates usually use `patch`.

## Pull request checklist

- [ ] `pnpm verify` passes (including `pnpm test:coverage` and `pnpm docs:links`).
- [ ] `pnpm build-docs` succeeds when docs were changed.
- [ ] New/changed public APIs have JSDoc and types.
- [ ] A changeset is included for user-visible changes.
- [ ] No secrets, tokens or generated build artifacts are committed.
- [ ] Dependencies respect the policy in [Security and dependencies](/guide/security).

## Reporting issues

Use [GitHub Issues](https://github.com/pigeonposse/collectium/issues) for bugs and feature requests. For security vulnerabilities follow [SECURITY.md](https://github.com/pigeonposse/collectium/blob/main/SECURITY.md).
