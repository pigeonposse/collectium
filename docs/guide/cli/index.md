# `@collectium/cli`

Command line interface for Collectium. The binary is named `collectium` and is also re-exported by the `collectium` umbrella package.

## Installation

```bash
pnpm add -D @collectium/cli
# or install the binary globally
pnpm add -g @collectium/cli
```

## Commands

```text
collectium <command> [flags]

Commands:
  run                      Collect data and print it (optionally write JSON)
  check <id>               Validate local files for a collector ID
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

Validates files in a working directory against the schemas of the given collector ID.

```bash
collectium --config ./collectium.config.ts check pigeonposse --cwd .
```

- `--cwd <path>` defaults to the current working directory.
- Exits with code `1` if a file does not match its schema.

### `config`

Prints the resolved configuration object:

```bash
collectium --config ./collectium.config.ts config
```

## Global flags

| Flag                  | Description                                                    |
| --------------------- | -------------------------------------------------------------- |
| `-c, --config <path>` | Path to a JS/TS configuration file. Required for all commands. |
| `--cwd <path>`        | Working directory used by `check`.                             |
| `-o, --output <path>` | JSON output file used by `run`.                                |
| `-h, --help`          | Print help.                                                    |
| `-v, --version`       | Print the CLI version.                                         |

## Configuration file resolution

The `--config` path can be:

- a file with an explicit extension (`.js`, `.mjs`, `.cjs`, `.ts`, ...), imported directly;
- a path without extension, resolved by trying `.js`, `.mjs` and `.cjs`.

The module must export the options object as `default`. When using TypeScript config files, run the CLI through `tsx` or compile it first:

```bash
pnpm tsx node_modules/@collectium/cli/dist/index.mjs --config ./collectium.config.ts run
```

Using `@collectium/preset-github` is the recommended way to generate a complete configuration object.

## Update notifications

After every run the CLI checks npm for a newer version of `@collectium/cli` using `@clippium/updater` and prints installation instructions when one is available. This check is best-effort and never blocks the command result.

See the generated [API reference](api.md).

## ➕ More

- 📖 [API Docs](api.md)
- 📦 [NPM](https://www.npmjs.com/package/@collectium/cli)
