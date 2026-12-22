# `@collectium/preset-github`

Opinionated preset that prepares a complete Collectium configuration for collecting GitHub repositories and their metadata.

## Installation

```bash
pnpm add @collectium/preset-github @collectium/core
```

## Usage

```ts
// collectium.config.ts
import setGithubPreset from '@collectium/preset-github'

export default setGithubPreset({
	id: 'my-org',
	user: 'my-org',
	branch: 'main',
	userType: 'org',
	token: process.env.GITHUB_TOKEN,
	repos: ['my-repo', 'other-*'],
	configPath: ['.my-org'],
})
```

The default export is `setGithubPreset`.

## Options

`setGithubPreset(data, opts?)` merges `data` into the `github[id]` collector options.

### `data`

| Option       | Type                     | Default                  | Description                                                     |
| ------------ | ------------------------ | ------------------------ | --------------------------------------------------------------- |
| `user`       | `string`                 | —                        | GitHub user or organization. Required.                          |
| `id`         | `string`                 | `data.id` or `data.user` | Response key and collector ID.                                  |
| `branch`     | `string`                 | `'main'`                 | Branch used to read repository files.                           |
| `token`      | `string`                 | —                        | GitHub token (recommended).                                     |
| `userType`   | `'user' \| 'org'`        | `'user'`                 | Account type.                                                   |
| `repos`      | `string[]`               | all repositories         | Repository glob patterns.                                       |
| `releases`   | `boolean \| 'no-assets'` | `false`                  | Include releases (optionally without assets).                   |
| `configPath` | `string[]`               | `['.<id>']`              | Base paths for project configuration files (without extension). |
| `customType` | `string[]`               | —                        | Extra allowed project types for the config schema.              |
| `hook`       | object                   | preset hooks             | Override `onContent` / `afterRepo` hooks.                       |

### `opts`

Global Collectium options (`config.debug`, `config.skipError`, `config.skipWarn`). By default the preset enables `skipError` and `skipWarn`, and forwards any fields from the `hook` you pass.

## Files collected from each repository

The preset defines content entries for:

| Key               | Default input                               | Schema                                       |
| ----------------- | ------------------------------------------- | -------------------------------------------- |
| `config`          | `<configPath>.yml` and `.yaml`              | Project configuration schema (`web` record). |
| `package`         | `package.json`                              | Passthrough object (optional).               |
| `readme`          | `README.md`                                 | String.                                      |
| `composer`        | `composer.json`                             | Passthrough object (optional).               |
| `security`        | `SECURITY.md`                               | String (optional).                           |
| `contributting`   | `CONTRIBUTING.md`                           | String (optional).                           |
| `support`         | `SUPPORT.md`                                | String (optional).                           |
| `code-of-conduct` | `CODE_OF_CONDUCT.md`                        | String (optional).                           |
| `logo`            | `docs/public/logo.png`, `docs/logo.png`     | String (optional).                           |
| `banner`          | `docs/public/banner.png`, `docs/banner.png` | String (optional).                           |

Binary image files are converted to their repository URL by the preset's `onContent` hook.

## Project configuration schema

The `config` content file is validated with `configSchema(z, customType)`. Each project is declared under `web`:

```yaml
web:
    my-project:
        name: My Project
        type: [library, cli]
        status: active
        version: 1.2.3
        desc: Short description
        homepage: https://example.com
        docs: https://example.com/docs
        changelog: https://github.com/org/repo/blob/main/CHANGELOG.md
        library: https://www.npmjs.com/package/my-project
        container: https://hub.docker.com/r/org/my-project
        license:
            name: MIT
            url: https://github.com/org/repo/blob/main/LICENSE
        logo: https://example.com/logo.png
        logoMode: multiple
        banner: https://example.com/banner.png
        services:
            npm: https://www.npmjs.com/package/my-project
            jsr: https://jsr.io/@org/my-project
            dockerhub: https://hub.docker.com/r/org/my-project
```

- `type` accepts the built-in tags in `configTags(customType)` (`library`, `cli`, `api`, `api-rest`, `web`, `plugin`, `theme`, ...) and any custom tags you provide.
- `status` defaults to `active`.
- `logoMode` defaults to `multiple` and accepts `dark`, `light` or `multiple`.
- Unknown project fields are rejected because the schema is strict.

## Automatic project configuration

If a repository has no `config` file, the preset's `afterRepo` hook tries to build one from `package.json` / `composer.json` using the `extra` metadata conventions:

- `extra.config === false` disables automatic generation.
- Reads name, description, homepage, version, license, keywords, library/changelog/docs/container URLs and service URLs from `extra.*URL` or `extra.*Url`.
- Filters `type` against the allowed tags and defaults to `['library']`.
- Fills `logo` and `banner` URLs from collected content when present.

## Validate a project configuration

```ts
import { Checker } from '@collectium/check'
import setGithubPreset from '@collectium/preset-github'

const options = setGithubPreset({
	user: 'my-org',
	userType: 'org',
	configPath: ['.my-org'],
})

const checker = new Checker(options)
await checker.run('my-org', { cwd: process.cwd() })
```

## Notes

- Avoid committing tokens. Pass `process.env.GITHUB_TOKEN` at runtime.
- `configPath` values are normalised by removing any `.yml` / `.yaml` suffix; both extensions are always attempted.
- See [Core](/guide/core) for the underlying GitHub collector options and hooks.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/preset-github)
