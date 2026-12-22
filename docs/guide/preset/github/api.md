# `@collectium/preset-github` - API documentation

## Functions

### setGithubPreset()

```ts
function setGithubPreset<ID extends string = string>(data: Data & {
  configPath?: string[];
  customType?: string[];
  id?: ID;
}, opts?: Omit<CollectiumOpts, "github">): CollectiumOpts;
```

Create a ready-to-use Collectium configuration for a GitHub user or organization.

The preset registers GitHub repository metadata, README/package/composer files,
project configuration files, release data and optional custom types. It also
derives a `web` configuration entry from `package.json`/`composer.json` `extra`
metadata when no configuration file exists in the repository.

#### Type Parameters

| Type Parameter | Default type |
| ------ | ------ |
| <a id="type-parameter-id"></a> `ID` *extends* `string` | `string` |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `Data` & \{ `configPath?`: `string`[]; `customType?`: `string`[]; `id?`: `ID`; \} | GitHub collection options and preset data. |
| `opts?` | `Omit`\<`CollectiumOpts`, `"github"`\> | Global Collectium options. |

#### Returns

`CollectiumOpts`

Collectium options object.

#### Example

```ts
import setGithubPreset from '@collectium/preset-github'
const config = setGithubPreset({ user: 'pigeonposse', userType: 'org', repos: ['collectium'] })
```

## References

### default

Renames and re-exports [setGithubPreset](#setgithubpreset)
