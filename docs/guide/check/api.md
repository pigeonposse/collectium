# `@collectium/check` - API documentation

## Classes

### Checker

Checker class to validate schemas against specified content files.

It reads content definitions exposed by preset definitions in the Collectium
configuration. `run(id)` checks all files of `preset[id]`.

#### Example

```ts
import { Checker } from '@collectium/check'
const checker = new Checker('./collectium.config.ts')
await checker.run('github', { cwd: process.cwd() })
```

#### Constructors

##### Constructor

```ts
new Checker(opts: CheckOpts): Checker;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | [`CheckOpts`](#checkopts) |

###### Returns

[`Checker`](#checker)

#### Methods

##### run()

```ts
run(id: string, opts?: {
  cwd?: string;
}): Promise<undefined>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `id` | `string` |
| `opts?` | \{ `cwd?`: `string`; \} |
| `opts.cwd?` | `string` |

###### Returns

`Promise`\<`undefined`\>

##### validate()

```ts
validate(id: string, opts?: {
  cwd?: string;
}): Promise<CheckValidationResult>;
```

Validate files without printing or exiting the process. Useful for tools/APIs.

###### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `id` | `string` | Preset ID. |
| `opts?` | \{ `cwd?`: `string`; \} | Options. |
| `opts.cwd?` | `string` | Working directory. |

###### Returns

`Promise`\<[`CheckValidationResult`](#checkvalidationresult)\>

Structured validation result.

## Type Aliases

### CheckEntryResult

```ts
type CheckEntryResult = {
  error?: string;
  key: string;
  path?: string;
  skipped?: boolean;
  valid: boolean;
};
```

#### Properties

##### error?

```ts
error?: string;
```

##### key

```ts
key: string;
```

##### path?

```ts
path?: string;
```

##### skipped?

```ts
skipped?: boolean;
```

##### valid

```ts
valid: boolean;
```

***

### CheckOpts

```ts
type CheckOpts = CollectiumOpts | CollectiumOptsPath;
```

***

### CheckValidationResult

```ts
type CheckValidationResult = {
  cwd: string;
  entries: CheckEntryResult[];
  errors: string[];
  preset: string;
  valid: boolean;
};
```

#### Properties

##### cwd

```ts
cwd: string;
```

##### entries

```ts
entries: CheckEntryResult[];
```

##### errors

```ts
errors: string[];
```

##### preset

```ts
preset: string;
```

##### valid

```ts
valid: boolean;
```
