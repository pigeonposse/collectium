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

## Type Aliases

### CheckOpts

```ts
type CheckOpts = CollectiumOpts | CollectiumOptsPath;
```
