# `@collectium/cli` - API documentation

## Functions

### run()

```ts
function run(): Promise<void>;
```

#### Returns

`Promise`\<`void`\>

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
