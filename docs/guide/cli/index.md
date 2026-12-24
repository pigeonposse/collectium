# `@collectium/cli`

Command line interface for Collectium. The binary is named `collectium` and is also re-exported by the `collectium` umbrella package.

## Installation

```bash
pnpm add -D @collectium/cli
# or install the binary globally
pnpm add -g @collectium/cli
```

## Built with Clippium

The CLI is defined with [`clippium`](https://clippium.pigeonposse.com) from npm:

- `clippium` parses commands, flags, positionals, validation and help.
- `@clippium/preset-default` adds the `--help`/`--version` (and `-h`/`-v`) flags.
- `@clippium/preset-colored` and `@clippium/color` style help, status messages and errors with terminal color support. Colors follow standard terminal detection and can be controlled with `FORCE_COLOR`/`NO_COLOR`.
- `@clippium/updater` checks npm for newer CLI versions after each run.

Commands include examples and help sections generated directly from the Clippium data definition (`cliData`).

## Commands

```text
collectium <command> [flags]

Commands:
  run                      Collect data and print it (optionally write JSON)
  check <preset>           Validate local files for a preset ID
  config                   Print the resolved configuration
```

### `run`

Collects data with the configuration passed through `--config`.

```bash
collectium --config ./collectium.config.ts run
collectium --config ./collectium.config.ts run --output ./data.json
collectium --config ./collectium.config.ts run -o data
```

- `-o, --output <path>` writes `JSON.stringify(data, undefined, '\t')`. A `.json` extension is appended when omitted.
- Without `--output`, the result is printed with `console.dir`.

### `check <id>`

Validates files in a working directory against the content schemas of the given preset ID (for example `github`).

```bash
collectium --config ./collectium.config.ts check github --cwd .
```

- `--cwd <path>` defaults to the current working directory.
- Exits with code `1` if a file does not match its schema.

### `config`

Prints the resolved configuration object:

```bash
collectium --config ./collectium.config.ts config
```

## Flags

### Global flags

| Flag                  | Description                                                    |
| --------------------- | -------------------------------------------------------------- |
| `-c, --config <path>` | Path to a JS/TS configuration file. Required for all commands. |
| `-h, --help`          | Print help (colored through `@clippium/preset-colored`).       |
| `-v, --version`       | Print the CLI version.                                         |

### Command flags

| Flag                  | Command | Description                                 |
| --------------------- | ------- | ------------------------------------------- |
| `-o, --output <path>` | `run`   | JSON output file written after collecting.  |
| `--cwd <path>`        | `check` | Working directory validated by the checker. |

Use `collectium <command> --help` to see command-specific flags, positionals and examples.

## Configuration file resolution

The `--config` path can be:

- a file with an explicit extension (`.ts`, `.mts`, `.cts`, `.js`, `.mjs`, `.cjs`), loaded through `jiti`;
- a path without extension, resolved by trying `.ts`, `.mts`, `.cts`, `.js`, `.mjs` and `.cjs` in that order.

The module must export the options object as `default`. TypeScript configuration files work natively without requiring a separate build step or `tsx` wrapper:

```bash
collectium --config ./collectium.config.ts run
```

A configuration file registers presets under `preset`:

```ts
// collectium.config.ts
import { defineConfig } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'
import setNpmPreset from '@collectium/preset-npm'

export default defineConfig({
	preset: {
		github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
		npm: setNpmPreset({ packages: ['collectium'] }),
	},
	config: { skipError: true, skipWarn: true },
})
```

## Update notifications

For local development use `pnpm --filter @collectium/cli dev` or `pnpm --filter @collectium/cli dev:watch`.

After every run the CLI checks npm for a newer version of `@collectium/cli` using `@clippium/updater` and prints installation instructions when one is available. This check is best-effort and never blocks the command result.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/cli)
