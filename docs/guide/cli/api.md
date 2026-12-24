# `@collectium/cli` - API documentation

## Functions

### createCli()

```ts
function createCli(): Clippium<{
  commands: {
     check: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           cwd: {
              desc: string;
              type: "string";
           };
        };
        positionals: {
           id: {
              desc: string;
              required: true;
              type: "string";
           };
        };
     };
     config: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
     };
     run: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           output: {
              alias: string[];
              desc: string;
              type: "string";
           };
        };
     };
  };
  desc: string;
  examples: {
     desc: string;
     value: string;
  }[];
  flags: {
     config: {
        alias: string[];
        desc: string;
        group: string;
        type: "string";
     };
  };
  more: string;
  name: string;
  version: string;
}>;
```

Create a configured Clippium CLI instance.

Uses `@clippium/preset-default` for help/version flags,
`@clippium/preset-colored` for help theming and `@clippium/color` for output.

#### Returns

`Clippium`\<\{
  `commands`: \{
     `check`: \{
        `desc`: `string`;
        `examples`: \{
           `desc`: `string`;
           `value`: `string`;
        \}[];
        `flags`: \{
           `cwd`: \{
              `desc`: `string`;
              `type`: `"string"`;
           \};
        \};
        `positionals`: \{
           `id`: \{
              `desc`: `string`;
              `required`: `true`;
              `type`: `"string"`;
           \};
        \};
     \};
     `config`: \{
        `desc`: `string`;
        `examples`: \{
           `desc`: `string`;
           `value`: `string`;
        \}[];
     \};
     `run`: \{
        `desc`: `string`;
        `examples`: \{
           `desc`: `string`;
           `value`: `string`;
        \}[];
        `flags`: \{
           `output`: \{
              `alias`: `string`[];
              `desc`: `string`;
              `type`: `"string"`;
           \};
        \};
     \};
  \};
  `desc`: `string`;
  `examples`: \{
     `desc`: `string`;
     `value`: `string`;
  \}[];
  `flags`: \{
     `config`: \{
        `alias`: `string`[];
        `desc`: `string`;
        `group`: `string`;
        `type`: `"string"`;
     \};
  \};
  `more`: `string`;
  `name`: `string`;
  `version`: `string`;
\}\>

Configured Clippium instance.

***

### run()

```ts
function run(): Promise<void>;
```

Run the Collectium CLI using the arguments from `process.argv`.

#### Returns

`Promise`\<`void`\>

Resolves when the command finishes.

***

### updater()

```ts
function updater(opts: {
  name: string;
  version: string;
}): Promise<void>;
```

Checks if a package needs to be updated.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | \{ `name`: `string`; `version`: `string`; \} | options |
| `opts.name` | `string` | name of the package |
| `opts.version` | `string` | current version of the package |

#### Returns

`Promise`\<`void`\>

## Variables

### cliData

```ts
const cliData: {
  commands: {
     check: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           cwd: {
              desc: string;
              type: "string";
           };
        };
        positionals: {
           id: {
              desc: string;
              required: true;
              type: "string";
           };
        };
     };
     config: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
     };
     run: {
        desc: string;
        examples: {
           desc: string;
           value: string;
        }[];
        flags: {
           output: {
              alias: string[];
              desc: string;
              type: "string";
           };
        };
     };
  };
  desc: string;
  examples: {
     desc: string;
     value: string;
  }[];
  flags: {
     config: {
        alias: string[];
        desc: string;
        group: string;
        type: "string";
     };
  };
  more: string;
  name: string;
  version: string;
};
```

#### Type Declaration

| Name | Type | Default value |
| ------ | ------ | ------ |
| <a id="property-commands"></a> `commands` | \{ `check`: \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags`: \{ `cwd`: \{ `desc`: `string`; `type`: `"string"`; \}; \}; `positionals`: \{ `id`: \{ `desc`: `string`; `required`: `true`; `type`: `"string"`; \}; \}; \}; `config`: \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; \}; `run`: \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags`: \{ `output`: \{ `alias`: `string`[]; `desc`: `string`; `type`: `"string"`; \}; \}; \}; \} | - |
| `commands.check` | \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags`: \{ `cwd`: \{ `desc`: `string`; `type`: `"string"`; \}; \}; `positionals`: \{ `id`: \{ `desc`: `string`; `required`: `true`; `type`: `"string"`; \}; \}; \} | - |
| `commands.check.desc` | `string` | `'Validate local files for a preset ID'` |
| `commands.check.examples` | \{ `desc`: `string`; `value`: `string`; \}[] | - |
| `commands.check.flags` | \{ `cwd`: \{ `desc`: `string`; `type`: `"string"`; \}; \} | - |
| `commands.check.flags.cwd` | \{ `desc`: `string`; `type`: `"string"`; \} | - |
| `commands.check.flags.cwd.desc` | `string` | `'Working directory used by check'` |
| `commands.check.flags.cwd.type` | `"string"` | `'string'` |
| `commands.check.positionals` | \{ `id`: \{ `desc`: `string`; `required`: `true`; `type`: `"string"`; \}; \} | - |
| `commands.check.positionals.id` | \{ `desc`: `string`; `required`: `true`; `type`: `"string"`; \} | - |
| `commands.check.positionals.id.desc` | `string` | `'Preset ID to validate (for example github)'` |
| `commands.check.positionals.id.required` | `true` | `true` |
| `commands.check.positionals.id.type` | `"string"` | `'string'` |
| `commands.config` | \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; \} | - |
| `commands.config.desc` | `string` | `'Print the resolved configuration'` |
| `commands.config.examples` | \{ `desc`: `string`; `value`: `string`; \}[] | - |
| `commands.run` | \{ `desc`: `string`; `examples`: \{ `desc`: `string`; `value`: `string`; \}[]; `flags`: \{ `output`: \{ `alias`: `string`[]; `desc`: `string`; `type`: `"string"`; \}; \}; \} | - |
| `commands.run.desc` | `string` | `'Collect data and print it (optionally write JSON)'` |
| `commands.run.examples` | \{ `desc`: `string`; `value`: `string`; \}[] | - |
| `commands.run.flags` | \{ `output`: \{ `alias`: `string`[]; `desc`: `string`; `type`: `"string"`; \}; \} | - |
| `commands.run.flags.output` | \{ `alias`: `string`[]; `desc`: `string`; `type`: `"string"`; \} | - |
| `commands.run.flags.output.alias` | `string`[] | - |
| `commands.run.flags.output.desc` | `string` | `'Write the result to a JSON path (used with run)'` |
| `commands.run.flags.output.type` | `"string"` | `'string'` |
| <a id="property-desc"></a> `desc` | `string` | `description` |
| <a id="property-examples"></a> `examples` | \{ `desc`: `string`; `value`: `string`; \}[] | - |
| <a id="property-flags"></a> `flags` | \{ `config`: \{ `alias`: `string`[]; `desc`: `string`; `group`: `string`; `type`: `"string"`; \}; \} | - |
| `flags.config` | \{ `alias`: `string`[]; `desc`: `string`; `group`: `string`; `type`: `"string"`; \} | - |
| `flags.config.alias` | `string`[] | - |
| `flags.config.desc` | `string` | `'Path to the Collectium configuration file'` |
| `flags.config.group` | `string` | `'Global flags:'` |
| `flags.config.type` | `"string"` | `'string'` |
| <a id="property-more"></a> `more` | `string` | - |
| <a id="property-name"></a> `name` | `string` | `BIN_NAME` |
| <a id="property-version"></a> `version` | `string` | - |
