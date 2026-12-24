# AGENTS.md — Collectium (monorepo)

Este repositorio es un monorepo pnpm de herramientas para recolectar información de GitHub y URLs personalizadas, construido y documentado con **dovenv** (`@dovenv/theme-pigeonposse`).

## 1. Estructura

- `packages/core`: `@collectium/core` (motor agnóstico de presets, `custom`, schemas Zod, hooks, tipos; solo depende de `zod`).
- `packages/check`: `@collectium/check` (valida ficheros locales contra schemas de contenido de presets).
- `packages/cli`: `@collectium/cli` (binario `collectium` basado en `clippium` con `@clippium/preset-default`, `@clippium/preset-colored`, `@clippium/color` y `@clippium/updater`).
- `packages/lib`: `collectium` (paraguas: reexporta core/check y expone el binario).
- `packages/api`: `@collectium/api` (apps REST standard/local/sqlite con Backan; rutas `/all`, `/preset/:id`, `/custom`).
- `packages/builder`: `@collectium/builder` (JSON Schema, OpenAPI, binarios).
- `packages/mcp`: `@collectium/mcp` (servidor MCP stdio/HTTP/SSE para exponer presets, schemas, docs y caché a clientes LLM).
- `packages/preset/github`: `@collectium/preset-github` (colector GitHub propio con fetch nativo, filtros, hooks y schema de configuración).
- `packages/preset/gitea`: `@collectium/preset-gitea` (colector Gitea REST v1 con fetch nativo, filtros, hooks y schema de configuración).
- `packages/preset/npm`: `@collectium/preset-npm` (preset NPM: metadatos, descargas, series y agregados).
- `packages/preset/dockerhub`: `@collectium/preset-dockerhub` (repositorios, tags, pulls y estrellas de Docker Hub).
- `packages/preset/packagist`: `@collectium/preset-packagist` (metadatos y descargas de Packagist/Composer).
- `packages/preset/pypi`: `@collectium/preset-pypi` (metadatos y descargas de PyPI/pypistats).
- `packages/preset/crates`: `@collectium/preset-crates` (metadatos y descargas de crates.io).
- `packages/preset/wordpress`: `@collectium/preset-wordpress` (plugins, temas y autores de WordPress.org).
- `packages/preset/browser-stores`: `@collectium/preset-browser-stores` (extensiones de Firefox AMO, Safari/App Store y adaptadores HTML para Chrome, Edge y Opera).
- `packages/preset/ide-marketplaces`: `@collectium/preset-ide-marketplaces` (extensiones de VS Code Marketplace, Open VSX y plugins de JetBrains Marketplace).

Configuración del workspace: `.dovenv/core.js`, `.dovenv/main.js`, `.dovenv/pigeonposse.yml`, `pnpm-workspace.yaml`.

## 2. Reglas del repositorio

1. **pnpm + lockfile comprometido**: `pnpm install --frozen-lockfile` en CI. Versiones directas con prefijo `~`. `minimumReleaseAge: 1440` en `pnpm-workspace.yaml`.
2. **Dependencias seguras**: no elimines `allowBuilds` sin revisar scripts de instalación; usa `pnpm audit --fix` y verifica con `pnpm verify`. Dependabot + workflow de seguridad actualizan parches automáticamente.
3. **Documentación con dovenv**: edita las fuentes (`packages/<pkg>/docs/index.md`, `packages/lib/docs/guide.md`, `packages/lib/docs/README.md`, JSDoc, guías manuales en `docs/guide/`), nunca los ficheros generados (`docs/guide/<pkg>/index.md`, `api.md`, `docs/index.md`, `docs/contributors.md`). Regenera con `pnpm predocs` y valida `pnpm build-docs`.
4. **Calidad**: oxlint (`pnpm lint`) + Prettier (`pnpm format:check`). No vuelvas a introducir ESLint. Config en `oxlintrc.json`, `.prettierrc`, `.prettierignore`.
5. **TypeScript estricto**: `pnpm typecheck` debe pasar (tsc `--noEmit` por paquete; las declaraciones las genera unbuild/vite-plugin-dts). No añadas `// @ts-ignore` nuevos sin justificar.
6. **Imports**: usa prefijos `node:` para módulos nativos (`node:path`, `node:fs/promises`, `node:process`, ...).
7. **Secretos**: tokens GitHub y credenciales solo por variables de entorno o GitHub Secrets; nunca commitear `.env` ni tokens. En `debug` los tokens se enmascaran.
8. **Versiones**: todos los paquetes `@collectium/*` y `collectium` van en lockstep (changesets `fixed`). Cualquier cambio visible o de dependencias requiere changeset en `.changeset/` (normalmente `patch` en este repo). `pnpm exec dovenv pkg version` aplica los changesets.
9. **Commits**: Conventional Commits (`feat`, `fix`, `refactor`, `perf`, `docs`, `style`, `test`, `build`, `ci`, `chore`). Scopes definidos en `.dovenv/main.js` (`packages`, `core`, `env`, `all`).
10. **Rendimiento dev**: mantén la config Vite de `packages/api/vite.config.ts` (dts solo en build, `devServer` solo en serve, `oxc.target`, `server.warmup`). Usa la caché de Prettier.

## 3. Comandos

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm typecheck
pnpm test
pnpm lint
pnpm format        # escribe
pnpm format:check
pnpm predocs       # dovenv predocs (regenera guías/API/README/package.json)
pnpm dev:docs      # servidor VitePress
pnpm build-docs    # predocs + build
pnpm security:audit
pnpm security:fix
pnpm verify        # typecheck + build + test + lint + format:check + audit
```

## 4. Antes de terminar

- [ ] `pnpm verify` en verde.
- [ ] `pnpm build-docs` en verde si se tocó documentación.
- [ ] Cambios de dependencias con `pnpm audit --prod` y `pnpm audit` sin vulnerabilidades.
- [ ] Changeset añadido si aplica.
- [ ] Sin secretos ni artefactos de build en el diff.
- [ ] Al reportar: qué cambió, comandos ejecutados y resultado, limitaciones y siguiente paso. No afirmes nada que no hayas ejecutado.

## 5. Estado actual y siguientes mejoras

- Tests unitarios y cobertura mínima activos en todos los paquetes (`pnpm test:coverage`); CI en matriz Node 20/22/24.
- Dependencias mayores actualizadas (TypeScript 7, `@hono/zod-openapi` 1.x, `globby` 17, `matcher` 7, `zod-validation-error` 5, `@changesets/changelog-github` 2).
- `zod-to-json-schema` sustituido por `z.toJSONSchema` de Zod 4 en `@collectium/builder`.
- Documentación de uso con dovenv, ejemplos, seguridad y enlaces automáticos (`pnpm docs:links`).
- Patches en `.dovenv/patches/` y stub `.dovenv/stubs/dovenv-eslint-config` para compatibilidad de tooling; no eliminar sin revisar `pnpm predocs`/`pnpm build`.
- Pendiente: considerar `trustPolicy: no-downgrade` cuando los paquetes @dovenv/@structium publiquen metadatos de confianza compatibles; ampliar tests de integración/E2E reales y revisar avisos de peer dependencies.
