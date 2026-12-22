# `@collectium/check`

Validate files in your repository against the content Zod schemas exposed by configured Collectium presets.

## Installation

```bash
pnpm add @collectium/check @collectium/core @collectium/preset-github
```

## Usage

```ts
import { Checker } from '@collectium/check'
import setGithubPreset from '@collectium/preset-github'

const config = {
	preset: {
		github: setGithubPreset({
			user: 'my-org',
			userType: 'org',
			configPath: ['.my-project.yml'],
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
}

const checker = new Checker(config)

// Validate the files described by `preset.github.content(...)`
await checker.run('github', { cwd: process.cwd() })
```

Or load the configuration from a file:

```ts
const checker = new Checker('./collectium.config.ts')
await checker.run('github', { cwd: process.cwd() })
```

## How it works

1. Resolves the options either from an object or from a JavaScript/TypeScript configuration file path (loaded through `jiti`).
2. Looks up the preset definition by ID (`opts.preset[id]`).
3. Calls `preset.content({ config: opts.config || {} })` to get content schemas.
4. Uses `globby` to expand each `input` (string or array of glob patterns), including dotfiles.
5. Parses each file as JSON, YAML or TOML when possible.
6. Validates the result with the provided Zod schema.

- Successful files print a success badge.
- Invalid files print the `zod-validation-error` message with the failing path and terminate with exit code `1`.
- When no files match, the schema is validated against `undefined`, so optional/missing content is reported consistently.
- Content keys without a schema print `Any schema provided`.

## Content definitions

Preset definitions expose `content` as a factory so path toggles and custom inputs can be resolved from options:

```ts
const preset = {
	content() {
		return {
			package: {
				input: 'package.json',
				schema: z => z.object({ name: z.string(), version: z.string() }),
			},
			'project-config': {
				input: ['.my-project.yml', '.my-project.yaml'],
				schema: z => z.object({ web: z.record(z.string(), z.object({}).passthrough()) }),
			},
		}
	},
}
```

For `@collectium/preset-github`, the content keys are `config`, `package`, `readme`, `composer`, `security`, `contributing`, `support`, `codeOfConduct`, `logo` and `banner`. Disable entries with the preset `content: { key: false }` option or override paths with `contentInputs`.

## Programmatic validation without exiting

`Checker.run(id, opts)` prints results and exits on validation errors, which is ideal for CI. For agents/APIs (including `@collectium/mcp` `check_project`), use `Checker.validate(id, opts)`:

```ts
const result = await checker.validate('github', { cwd: process.cwd() })
// { preset, cwd, valid, entries: [{ key, path?, valid, skipped?, error? }], errors }
```

`validate` never writes to stdout/stderr, never exits and returns a structured result.

## CLI integration

The `collectium` CLI exposes this checker:

```bash
collectium --config ./collectium.config.ts check github --cwd .
```

`--cwd` defaults to `process.cwd()`.

## Notes

- The checker exits the process on validation errors, which makes it suitable for CI pipelines.
- Use the `--config`/`-c` CLI flag or pass the options object directly to `new Checker()`.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/check)
