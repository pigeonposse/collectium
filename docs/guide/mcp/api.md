# `@collectium/mcp` - API documentation

## Functions

### createCollectiumMcpServer()

```ts
function createCollectiumMcpServer(options?: CollectiumMcpOptions): McpServer;
```

Create a full Collectium MCP server with tools, resources and prompts.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`CollectiumMcpOptions`](#collectiummcpoptions) | Configured presets, config, docs/cache locations and security options. |

#### Returns

`McpServer`

Configured MCP server (connect it to a transport).

#### Example

```ts
const server = createCollectiumMcpServer({
  preset: { github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }) },
})
```

***

### defineMcpConfig()

```ts
function defineMcpConfig(config: McpConfigFile): McpConfigFile;
```

Identity helper with MCP-specific config typing.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `config` | [`McpConfigFile`](#mcpconfigfile) | Configuration object. |

#### Returns

[`McpConfigFile`](#mcpconfigfile)

The same configuration with types preserved.

***

### extractCachedPreset()

```ts
function extractCachedPreset(data: unknown, preset?: string): unknown;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `unknown` |
| `preset?` | `string` |

#### Returns

`unknown`

***

### findDefaultConfig()

```ts
function findDefaultConfig(dir?: string): Promise<string | undefined>;
```

Find a default config file in a directory.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `dir?` | `string` | Directory to inspect. |

#### Returns

`Promise`\<`string` \| `undefined`\>

Existing config path, if any.

***

### loadMcpConfig()

```ts
function loadMcpConfig(path: string): Promise<McpConfigFile>;
```

Load an MCP/Collectium configuration file (TypeScript or JavaScript).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `path` | `string` | File path, with or without extension. |

#### Returns

`Promise`\<[`McpConfigFile`](#mcpconfigfile)\>

Loaded configuration.

***

### parseCliArgs()

```ts
function parseCliArgs(argv: string[]): CliArgs;
```

Parse CLI arguments for the `collectium-mcp` binary.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `argv` | `string`[] | Arguments without node/binary prefix. |

#### Returns

[`CliArgs`](#cliargs)

Parsed arguments.

***

### readCachedData()

```ts
function readCachedData(cache: McpCacheOptions | undefined, source?: CacheSource): Promise<CachedData>;
```

Read the latest data persisted by `@collectium/api/local` or `@collectium/api/sqlite`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `cache` | [`McpCacheOptions`](#mcpcacheoptions) \| `undefined` | Configured cache paths. |
| `source?` | [`CacheSource`](#cachesource) | Preferred source. |

#### Returns

`Promise`\<[`CachedData`](#cacheddata)\>

Parsed cached data.

***

### resolveCacheSource()

```ts
function resolveCacheSource(cache: McpCacheOptions | undefined, source?: CacheSource): {
  path: string;
  source: CacheSource;
};
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `cache` | [`McpCacheOptions`](#mcpcacheoptions) \| `undefined` |
| `source?` | [`CacheSource`](#cachesource) |

#### Returns

```ts
{
  path: string;
  source: CacheSource;
}
```

| Name | Type |
| ------ | ------ |
| `path` | `string` |
| `source` | [`CacheSource`](#cachesource) |

***

### runCli()

```ts
function runCli(argv?: string[]): Promise<CliRunResult>;
```

Run the Collectium MCP CLI with the given arguments.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `argv?` | `string`[] | CLI arguments. |

#### Returns

`Promise`\<[`CliRunResult`](#clirunresult)\>

Running server handle.

***

### startHttpMcpServer()

```ts
function startHttpMcpServer(opts: HttpMcpOptions): Promise<RunningHttpServer>;
```

Start an MCP server over Streamable HTTP or legacy HTTP+SSE.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `opts` | [`HttpMcpOptions`](#httpmcpoptions) | Server options and transport selection. |

#### Returns

`Promise`\<[`RunningHttpServer`](#runninghttpserver)\>

Running server handle with close helper.

## Type Aliases

### CachedData

```ts
type CachedData = {
  data: unknown;
  source: CacheSource;
};
```

#### Properties

##### data

```ts
data: unknown;
```

##### source

```ts
source: CacheSource;
```

***

### CacheSource

```ts
type CacheSource = "local" | "sqlite";
```

***

### CliArgs

```ts
type CliArgs = {
  authToken?: string;
  checkRoots?: string[];
  config?: string;
  dataLocal?: string;
  dataSqlite?: string;
  docsDir?: string[];
  giteaUrl?: string;
  help?: boolean;
  host?: string;
  port?: number;
  schemasDir?: string[];
  transport?: "stdio" | "http" | "sse";
  version?: boolean;
};
```

#### Properties

##### authToken?

```ts
authToken?: string;
```

##### checkRoots?

```ts
checkRoots?: string[];
```

##### config?

```ts
config?: string;
```

##### dataLocal?

```ts
dataLocal?: string;
```

##### dataSqlite?

```ts
dataSqlite?: string;
```

##### docsDir?

```ts
docsDir?: string[];
```

##### giteaUrl?

```ts
giteaUrl?: string;
```

##### help?

```ts
help?: boolean;
```

##### host?

```ts
host?: string;
```

##### port?

```ts
port?: number;
```

##### schemasDir?

```ts
schemasDir?: string[];
```

##### transport?

```ts
transport?: "stdio" | "http" | "sse";
```

##### version?

```ts
version?: boolean;
```

***

### CliRunResult

```ts
type CliRunResult = {
  http?: RunningHttpServer;
  options: CollectiumMcpOptions;
  server?: McpServer;
};
```

#### Properties

##### http?

```ts
http?: RunningHttpServer;
```

##### options

```ts
options: CollectiumMcpOptions;
```

##### server?

```ts
server?: McpServer;
```

***

### CollectiumMcpOptions

```ts
type CollectiumMcpOptions = {
  authToken?: string;
  cache?: McpCacheOptions;
  checkRoots?: string[];
  config?: CollectiumConfig;
  custom?: CustomOpts;
  docsDir?: string | string[];
  giteaToken?: string;
  giteaUrl?: string;
  githubToken?: string;
  host?: string;
  name?: string;
  port?: number;
  preset?: PresetMap;
  schemasDir?: string | string[];
  transport?: McpTransport;
  version?: string;
};
```

#### Properties

##### authToken?

```ts
authToken?: string;
```

Optional bearer token required for HTTP/SSE transports.

##### cache?

```ts
cache?: McpCacheOptions;
```

Cached data paths readable by `query_cached_data` and cache resources.

##### checkRoots?

```ts
checkRoots?: string[];
```

Allowed roots for `check_project`. Defaults to `process.cwd()`.

##### config?

```ts
config?: CollectiumConfig;
```

Default global Collectium config for configured presets.

##### custom?

```ts
custom?: CustomOpts;
```

Optional custom URL/callback collector config.

##### docsDir?

```ts
docsDir?: string | string[];
```

Extra documentation roots exposed as `collectium://docs/...` resources.

##### giteaToken?

```ts
giteaToken?: string;
```

Token used by the Gitea wrapper tool. Defaults to `GITEA_TOKEN`.

##### giteaUrl?

```ts
giteaUrl?: string;
```

Base URL used by the Gitea wrapper tool. Defaults to `GITEA_URL`.

##### githubToken?

```ts
githubToken?: string;
```

Token used by the GitHub wrapper tool. Defaults to `GITHUB_TOKEN`.

##### host?

```ts
host?: string;
```

##### name?

```ts
name?: string;
```

MCP server name.

##### port?

```ts
port?: number;
```

##### preset?

```ts
preset?: PresetMap;
```

Configured presets keyed by ID (same format as `CollectiumOpts.preset`).

##### schemasDir?

```ts
schemasDir?: string | string[];
```

Extra generated JSON/OpenAPI directories exposed as `collectium://schemas/...` resources.

##### transport?

```ts
transport?: McpTransport;
```

CLI/transport defaults (not needed for programmatic `createCollectiumMcpServer`).

##### version?

```ts
version?: string;
```

MCP server version.

***

### HttpMcpOptions

```ts
type HttpMcpOptions = {
  authToken?: string;
  host?: string;
  options: CollectiumMcpOptions;
  port?: number;
  transport?: Extract<McpTransport, "http" | "sse">;
};
```

#### Properties

##### authToken?

```ts
authToken?: string;
```

##### host?

```ts
host?: string;
```

##### options

```ts
options: CollectiumMcpOptions;
```

##### port?

```ts
port?: number;
```

##### transport?

```ts
transport?: Extract<McpTransport, "http" | "sse">;
```

***

### McpCacheOptions

```ts
type McpCacheOptions = {
  local?: string;
  sqlite?: string;
};
```

#### Properties

##### local?

```ts
local?: string;
```

Path to a JSON snapshot written by `@collectium/api/local`.

##### sqlite?

```ts
sqlite?: string;
```

Path to a SQLite database written by `@collectium/api/sqlite`.

***

### McpConfigFile

```ts
type McpConfigFile = {
  config?: CollectiumConfig;
  custom?: CustomOpts;
  mcp?: Omit<CollectiumMcpOptions, "preset" | "custom" | "config">;
  preset?: PresetMap;
};
```

#### Properties

##### config?

```ts
config?: CollectiumConfig;
```

##### custom?

```ts
custom?: CustomOpts;
```

##### mcp?

```ts
mcp?: Omit<CollectiumMcpOptions, "preset" | "custom" | "config">;
```

##### preset?

```ts
preset?: PresetMap;
```

***

### McpTransport

```ts
type McpTransport = "stdio" | "http" | "sse";
```

***

### PackageEcosystem

```ts
type PackageEcosystem = "npm" | "pypi" | "packagist" | "crates" | "dockerhub" | "wordpress";
```

***

### RepositoryProvider

```ts
type RepositoryProvider = "github" | "gitea";
```

***

### RunningHttpServer

```ts
type RunningHttpServer = {
  close: () => Promise<void>;
  port: number;
  server: Server;
  url: string;
};
```

#### Properties

##### close

```ts
close: () => Promise<void>;
```

###### Returns

`Promise`\<`void`\>

##### port

```ts
port: number;
```

##### server

```ts
server: Server;
```

##### url

```ts
url: string;
```

***

### ToolConfigOverrides

```ts
type ToolConfigOverrides = {
  cacheTtl?: number;
  retries?: number;
  retryDelay?: number;
  skipError?: boolean;
  skipWarn?: boolean;
  timeout?: number;
};
```

#### Properties

##### cacheTtl?

```ts
cacheTtl?: number;
```

##### retries?

```ts
retries?: number;
```

##### retryDelay?

```ts
retryDelay?: number;
```

##### skipError?

```ts
skipError?: boolean;
```

##### skipWarn?

```ts
skipWarn?: boolean;
```

##### timeout?

```ts
timeout?: number;
```

## Variables

### BUILT\_IN\_ECOSYSTEMS

```ts
const BUILT_IN_ECOSYSTEMS: PackageEcosystem[];
```

***

### createMcpServer

```ts
const createMcpServer: (options?: CollectiumMcpOptions) => McpServer = createCollectiumMcpServer;
```

Create a full Collectium MCP server with tools, resources and prompts.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`CollectiumMcpOptions`](#collectiummcpoptions) | Configured presets, config, docs/cache locations and security options. |

#### Returns

`McpServer`

Configured MCP server (connect it to a transport).

#### Example

```ts
const server = createCollectiumMcpServer({
  preset: { github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }) },
})
```
