# `@collectium/api` - API documentation

## Variables

### createApp

```ts
const createApp: (data: CreateOpts) => App<object>;
```

Creates an application that retrieves and validates data.

Exposes `GET /all`, one `GET /preset/:id` per configured preset and
`GET /custom`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `CreateOpts` | The data collection object. |

#### Returns

`App`\<`object`\>

The application with methods to access stored data.

#### Example

```ts
import createApp from '@collectium/api/standard'
const app = createApp({ collectium });
```

***

### createLocalApp

```ts
const createLocalApp: (data: CreateOpts & {
  opts: {
     loop?: number;
     path: string;
  };
}) => App<object>;
```

Creates an application that periodically saves and retrieves JSON data.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `CreateOpts` & \{ `opts`: \{ `loop?`: `number`; `path`: `string`; \}; \} | The configuration object. |

#### Returns

`App`\<`object`\>

The application with methods to access stored data.

#### Throws

If the path is not provided.

***

### createSqliteApp

```ts
const createSqliteApp: (data: 
  | CreateOpts
  | CreateOpts & {
  opts: {
     loop?: number;
     path?: string;
  };
}) => App<object>;
```

Creates an application that synchronizes data with a SQLite database.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | \| `CreateOpts` \| `CreateOpts` & \{ `opts`: \{ `loop?`: `number`; `path?`: `string`; \}; \} | The configuration object. |

#### Returns

`App`\<`object`\>

The application with methods to access stored data.

#### Throws

If the database path is not provided.
