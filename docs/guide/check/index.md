# `@collectium/check`

Validate files in your repository against the Zod schemas declared in a Collectium configuration.

## Installation

```bash
pnpm add @collectium/check
```

## Usage

```ts
import { Checker } from '@collectium/check'
import setGithubPreset from '@collectium/preset-github'

const opts = setGithubPreset({
	id: 'my-project',
	user: 'my-org',
	userType: 'org',
	configPath: ['.my-project'],
})

const checker = new Checker(opts)

// Validate the files described by the 'my-project' content schemas
await checker.run('my-project', { cwd: process.cwd() })
```

## How it works

1. Resolves the options either from an object or from a JavaScript/TypeScript configuration file path (loaded through `jiti`, including `.ts`/`.mts`/`.cts`).
2. Reads the `content` entries for the requested collector ID.
3. Uses `globby` to expand every `input` (string or array of glob patterns), enabling dotfiles.
4. Parses each file as JSON, YAML or TOML when possible.
5. Validates the result with the provided Zod schema.

- Successful files print a success badge.
- Invalid files print the `zod-validation-error` message with the failing path and terminate with exit code `1`.
- When no files match, the schema is validated against `undefined`, so optional/missing content is reported consistently.

## Content input formats

```ts
content: {
	package: {
		input: 'package.json',
		schema: z => z.object({ name: z.string(), version: z.string() }),
	},
	'project-config': {
		input: ['.my-project.yml', '.my-project.yaml'],
		schema: z => z.object({ web: z.record(z.string(), z.object({}).passthrough()) }),
	},
}
```

## CLI integration

The `collectium` CLI exposes this checker:

```bash
collectium --config ./collectium.config.ts check my-project --cwd .
```

`--cwd` defaults to `process.cwd()`.

## Notes

- The checker exits the process on validation errors, which makes it suitable for CI pipelines.
- Use the `--config`/`-c` CLI flag or pass the options object directly to `new Checker()`.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/check)
