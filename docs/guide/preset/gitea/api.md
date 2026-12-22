# `@collectium/preset-gitea` - API documentation

## Classes

### GiteaCollector

Collector for a Gitea user or organization and its repositories.

#### Constructors

##### Constructor

```ts
new GiteaCollector(data: GiteaPresetData, opts?: GiteaCollectorOptions): GiteaCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`GiteaPresetData`](#giteapresetdata) |
| `opts?` | [`GiteaCollectorOptions`](#giteacollectoroptions) |

###### Returns

[`GiteaCollector`](#giteacollector)

#### Methods

##### get()

```ts
get(): Promise<GiteaPresetResult>;
```

###### Returns

`Promise`\<[`GiteaPresetResult`](#giteapresetresult)\>

##### setConfig()

```ts
setConfig(config?: CollectiumConfig): void;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `config?` | `CollectiumConfig` |

###### Returns

`void`

## Functions

### configSchema()

```ts
function configSchema(
   z: __module, 
   customType?: string[], 
   mode?: ConfigMode
): ZodObject<{
  web:   | ZodOptional<ZodRecord<ZodString, 
     | ZodObject<{
     banner: ZodOptional<ZodString>;
     changelog: ZodOptional<ZodString>;
     container: ZodOptional<ZodString>;
     desc: ZodOptional<ZodString>;
     docs: ZodOptional<ZodString>;
     homepage: ZodOptional<ZodString>;
     library: ZodOptional<ZodString>;
     license: ZodOptional<ZodObject<{
        name: ...;
        url: ...;
     }, $strip>>;
     logo: ZodOptional<ZodString>;
     logoMode: ZodDefault<ZodEnum<{
        dark: ...;
        light: ...;
        multiple: ...;
     }>>;
     name: ZodOptional<ZodString>;
     services: ZodOptional<ZodObject<{
        dockerhub: ...;
        jsr: ...;
        npm: ...;
     }, $strip>>;
     status: ZodDefault<ZodEnum<{
        abandoned: ...;
        active: ...;
        alpha: ...;
        archived: ...;
        beta: ...;
        "coming-soon": ...;
        development: ...;
        idea: ...;
     }>>;
     type: ZodDefault<ZodArray<ZodEnum<...>>>;
     version: ZodOptional<ZodString>;
   }, $strict>
     | ZodObject<{
     banner: ZodOptional<ZodString>;
     changelog: ZodOptional<ZodString>;
     container: ZodOptional<ZodString>;
     desc: ZodOptional<ZodString>;
     docs: ZodOptional<ZodString>;
     homepage: ZodOptional<ZodString>;
     library: ZodOptional<ZodString>;
     license: ZodOptional<ZodUnion<readonly [..., ...]>>;
     logo: ZodOptional<ZodString>;
     logoMode: ZodDefault<ZodEnum<{
        dark: ...;
        light: ...;
        multiple: ...;
     }>>;
     name: ZodOptional<ZodString>;
     services: ZodOptional<ZodObject<{
        dockerhub: ...;
        jsr: ...;
        npm: ...;
     }, $loose>>;
     status: ZodDefault<ZodEnum<{
        abandoned: ...;
        active: ...;
        alpha: ...;
        archived: ...;
        beta: ...;
        "coming-soon": ...;
        development: ...;
        idea: ...;
     }>>;
     type: ZodDefault<ZodUnion<readonly [..., ..., ..., ...]>>;
     version: ZodOptional<ZodString>;
   }, $loose>>>
     | ZodOptional<ZodUnion<readonly [ZodRecord<ZodString, 
     | ZodObject<{
     banner: ZodOptional<...>;
     changelog: ZodOptional<...>;
     container: ZodOptional<...>;
     desc: ZodOptional<...>;
     docs: ZodOptional<...>;
     homepage: ZodOptional<...>;
     library: ZodOptional<...>;
     license: ZodOptional<...>;
     logo: ZodOptional<...>;
     logoMode: ZodDefault<...>;
     name: ZodOptional<...>;
     services: ZodOptional<...>;
     status: ZodDefault<...>;
     type: ZodDefault<...>;
     version: ZodOptional<...>;
   }, $strict>
     | ZodObject<{
     banner: ZodOptional<...>;
     changelog: ZodOptional<...>;
     container: ZodOptional<...>;
     desc: ZodOptional<...>;
     docs: ZodOptional<...>;
     homepage: ZodOptional<...>;
     library: ZodOptional<...>;
     license: ZodOptional<...>;
     logo: ZodOptional<...>;
     logoMode: ZodDefault<...>;
     name: ZodOptional<...>;
     services: ZodOptional<...>;
     status: ZodDefault<...>;
     type: ZodDefault<...>;
     version: ZodOptional<...>;
   }, $loose>>, ZodArray<
     | ZodObject<{
     banner: ZodOptional<...>;
     changelog: ZodOptional<...>;
     container: ZodOptional<...>;
     desc: ZodOptional<...>;
     docs: ZodOptional<...>;
     homepage: ZodOptional<...>;
     library: ZodOptional<...>;
     license: ZodOptional<...>;
     logo: ZodOptional<...>;
     logoMode: ZodDefault<...>;
     name: ZodOptional<...>;
     services: ZodOptional<...>;
     status: ZodDefault<...>;
     type: ZodDefault<...>;
     version: ZodOptional<...>;
   }, $strict>
     | ZodObject<{
     banner: ZodOptional<...>;
     changelog: ZodOptional<...>;
     container: ZodOptional<...>;
     desc: ZodOptional<...>;
     docs: ZodOptional<...>;
     homepage: ZodOptional<...>;
     library: ZodOptional<...>;
     license: ZodOptional<...>;
     logo: ZodOptional<...>;
     logoMode: ZodDefault<...>;
     name: ZodOptional<...>;
     services: ZodOptional<...>;
     status: ZodDefault<...>;
     type: ZodDefault<...>;
     version: ZodOptional<...>;
   }, $loose>>]>>;
}, $strip>;
```

#### Parameters

| Parameter | Type | Default value |
| ------ | ------ | ------ |
| `z` | `__module` | `undefined` |
| `customType?` | `string`[] | `undefined` |
| `mode?` | `ConfigMode` | `'strict'` |

#### Returns

`ZodObject`\<\{
  `web`:   \| `ZodOptional`\<`ZodRecord`\<`ZodString`, 
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<`ZodString`\>;
     `changelog`: `ZodOptional`\<`ZodString`\>;
     `container`: `ZodOptional`\<`ZodString`\>;
     `desc`: `ZodOptional`\<`ZodString`\>;
     `docs`: `ZodOptional`\<`ZodString`\>;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `library`: `ZodOptional`\<`ZodString`\>;
     `license`: `ZodOptional`\<`ZodObject`\<\{
        `name`: ...;
        `url`: ...;
     \}, `$strip`\>\>;
     `logo`: `ZodOptional`\<`ZodString`\>;
     `logoMode`: `ZodDefault`\<`ZodEnum`\<\{
        `dark`: ...;
        `light`: ...;
        `multiple`: ...;
     \}\>\>;
     `name`: `ZodOptional`\<`ZodString`\>;
     `services`: `ZodOptional`\<`ZodObject`\<\{
        `dockerhub`: ...;
        `jsr`: ...;
        `npm`: ...;
     \}, `$strip`\>\>;
     `status`: `ZodDefault`\<`ZodEnum`\<\{
        `abandoned`: ...;
        `active`: ...;
        `alpha`: ...;
        `archived`: ...;
        `beta`: ...;
        `"coming-soon"`: ...;
        `development`: ...;
        `idea`: ...;
     \}\>\>;
     `type`: `ZodDefault`\<`ZodArray`\<`ZodEnum`\<...\>\>\>;
     `version`: `ZodOptional`\<`ZodString`\>;
   \}, `$strict`\>
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<`ZodString`\>;
     `changelog`: `ZodOptional`\<`ZodString`\>;
     `container`: `ZodOptional`\<`ZodString`\>;
     `desc`: `ZodOptional`\<`ZodString`\>;
     `docs`: `ZodOptional`\<`ZodString`\>;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `library`: `ZodOptional`\<`ZodString`\>;
     `license`: `ZodOptional`\<`ZodUnion`\<readonly \[..., ...\]\>\>;
     `logo`: `ZodOptional`\<`ZodString`\>;
     `logoMode`: `ZodDefault`\<`ZodEnum`\<\{
        `dark`: ...;
        `light`: ...;
        `multiple`: ...;
     \}\>\>;
     `name`: `ZodOptional`\<`ZodString`\>;
     `services`: `ZodOptional`\<`ZodObject`\<\{
        `dockerhub`: ...;
        `jsr`: ...;
        `npm`: ...;
     \}, `$loose`\>\>;
     `status`: `ZodDefault`\<`ZodEnum`\<\{
        `abandoned`: ...;
        `active`: ...;
        `alpha`: ...;
        `archived`: ...;
        `beta`: ...;
        `"coming-soon"`: ...;
        `development`: ...;
        `idea`: ...;
     \}\>\>;
     `type`: `ZodDefault`\<`ZodUnion`\<readonly \[..., ..., ..., ...\]\>\>;
     `version`: `ZodOptional`\<`ZodString`\>;
   \}, `$loose`\>\>\>
     \| `ZodOptional`\<`ZodUnion`\<readonly \[`ZodRecord`\<`ZodString`, 
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<...\>;
     `changelog`: `ZodOptional`\<...\>;
     `container`: `ZodOptional`\<...\>;
     `desc`: `ZodOptional`\<...\>;
     `docs`: `ZodOptional`\<...\>;
     `homepage`: `ZodOptional`\<...\>;
     `library`: `ZodOptional`\<...\>;
     `license`: `ZodOptional`\<...\>;
     `logo`: `ZodOptional`\<...\>;
     `logoMode`: `ZodDefault`\<...\>;
     `name`: `ZodOptional`\<...\>;
     `services`: `ZodOptional`\<...\>;
     `status`: `ZodDefault`\<...\>;
     `type`: `ZodDefault`\<...\>;
     `version`: `ZodOptional`\<...\>;
   \}, `$strict`\>
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<...\>;
     `changelog`: `ZodOptional`\<...\>;
     `container`: `ZodOptional`\<...\>;
     `desc`: `ZodOptional`\<...\>;
     `docs`: `ZodOptional`\<...\>;
     `homepage`: `ZodOptional`\<...\>;
     `library`: `ZodOptional`\<...\>;
     `license`: `ZodOptional`\<...\>;
     `logo`: `ZodOptional`\<...\>;
     `logoMode`: `ZodDefault`\<...\>;
     `name`: `ZodOptional`\<...\>;
     `services`: `ZodOptional`\<...\>;
     `status`: `ZodDefault`\<...\>;
     `type`: `ZodDefault`\<...\>;
     `version`: `ZodOptional`\<...\>;
   \}, `$loose`\>\>, `ZodArray`\<
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<...\>;
     `changelog`: `ZodOptional`\<...\>;
     `container`: `ZodOptional`\<...\>;
     `desc`: `ZodOptional`\<...\>;
     `docs`: `ZodOptional`\<...\>;
     `homepage`: `ZodOptional`\<...\>;
     `library`: `ZodOptional`\<...\>;
     `license`: `ZodOptional`\<...\>;
     `logo`: `ZodOptional`\<...\>;
     `logoMode`: `ZodDefault`\<...\>;
     `name`: `ZodOptional`\<...\>;
     `services`: `ZodOptional`\<...\>;
     `status`: `ZodDefault`\<...\>;
     `type`: `ZodDefault`\<...\>;
     `version`: `ZodOptional`\<...\>;
   \}, `$strict`\>
     \| `ZodObject`\<\{
     `banner`: `ZodOptional`\<...\>;
     `changelog`: `ZodOptional`\<...\>;
     `container`: `ZodOptional`\<...\>;
     `desc`: `ZodOptional`\<...\>;
     `docs`: `ZodOptional`\<...\>;
     `homepage`: `ZodOptional`\<...\>;
     `library`: `ZodOptional`\<...\>;
     `license`: `ZodOptional`\<...\>;
     `logo`: `ZodOptional`\<...\>;
     `logoMode`: `ZodDefault`\<...\>;
     `name`: `ZodOptional`\<...\>;
     `services`: `ZodOptional`\<...\>;
     `status`: `ZodDefault`\<...\>;
     `type`: `ZodDefault`\<...\>;
     `version`: `ZodOptional`\<...\>;
   \}, `$loose`\>\>\]\>\>;
\}, `$strip`\>

***

### configTags()

```ts
function configTags(customType?: string[]): readonly ["software", "toolkit", "database", "security", "library", "js-library", "ts-library", "rust-library", "python-library", "cli", "bin", "api", "api-rest", "web", "pwa", "browser-game", "plugin", "wp-plugin", "mautic-plugin", "theme", "wp-theme", "mautic-theme", "browser-extension", "chrome-extension", "chromium-extension", "firefox-extension", "safari-extension", "edge-extension", "brave-extension", "opera-extension", "operagx-extension", "yandex-extension", "desktop-app", "macos-app", "linux-app", "windows-app", "mobile-app", "ios-app", "android-app", "ai", "llm", "bot", "chat-bot", "dev-tool", "ci-cd", "container", "docker", "kubernetes", "testing", "ui-kit", "ux-design", "web-design", "graphic-design", string];
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `customType?` | `string`[] |

#### Returns

readonly \[`"software"`, `"toolkit"`, `"database"`, `"security"`, `"library"`, `"js-library"`, `"ts-library"`, `"rust-library"`, `"python-library"`, `"cli"`, `"bin"`, `"api"`, `"api-rest"`, `"web"`, `"pwa"`, `"browser-game"`, `"plugin"`, `"wp-plugin"`, `"mautic-plugin"`, `"theme"`, `"wp-theme"`, `"mautic-theme"`, `"browser-extension"`, `"chrome-extension"`, `"chromium-extension"`, `"firefox-extension"`, `"safari-extension"`, `"edge-extension"`, `"brave-extension"`, `"opera-extension"`, `"operagx-extension"`, `"yandex-extension"`, `"desktop-app"`, `"macos-app"`, `"linux-app"`, `"windows-app"`, `"mobile-app"`, `"ios-app"`, `"android-app"`, `"ai"`, `"llm"`, `"bot"`, `"chat-bot"`, `"dev-tool"`, `"ci-cd"`, `"container"`, `"docker"`, `"kubernetes"`, `"testing"`, `"ui-kit"`, `"ux-design"`, `"web-design"`, `"graphic-design"`, `string`\]

***

### deriveConfigFromPackage()

```ts
function deriveConfigFromPackage(data: any, opts: {
  customType?: string[];
}): any;
```

Derive a `web` config entry from `package.json`/`composer.json` metadata when no
config file exists in a Gitea repository.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | `any` | Repository data. |
| `opts` | \{ `customType?`: `string`[]; \} | Custom type options. |
| `opts.customType?` | `string`[] | - |

#### Returns

`any`

Repository data, possibly with a derived config content.

***

### giteaDataSchema()

```ts
function giteaDataSchema(zod?: __module): ZodObject<{
  repos: ZodArray<ZodObject<{
     content: ZodOptional<ZodRecord<ZodString, ZodObject<{
        content: ZodOptional<ZodUnknown>;
        url: ZodString;
     }, $strip>>>;
     createdAt: ZodOptional<ZodString>;
     defaultBranch: ZodOptional<ZodString>;
     desc: ZodOptional<ZodString>;
     forks: ZodNumber;
     fullName: ZodString;
     homepage: ZodOptional<ZodString>;
     id: ZodString;
     isArchived: ZodBoolean;
     isEmpty: ZodBoolean;
     isFork: ZodBoolean;
     isMirror: ZodBoolean;
     isPrivate: ZodBoolean;
     issues: ZodNumber;
     language: ZodOptional<ZodString>;
     openPullRequests: ZodNumber;
     owner: ZodString;
     pushedAt: ZodOptional<ZodString>;
     releases: ZodOptional<ZodArray<ZodObject<{
        assets: ZodOptional<ZodArray<...>>;
        body: ZodOptional<ZodString>;
        createdAt: ZodOptional<ZodString>;
        isDraft: ZodBoolean;
        isPrerelease: ZodBoolean;
        name: ZodString;
        publishedAt: ZodOptional<ZodString>;
        tag: ZodString;
        url: ZodString;
     }, $strip>>>;
     releasesCount: ZodNumber;
     size: ZodOptional<ZodNumber>;
     stars: ZodNumber;
     tags: ZodOptional<ZodArray<ZodString>>;
     updatedAt: ZodOptional<ZodString>;
     url: ZodString;
     watchers: ZodNumber;
  }, $strip>>;
  url: ZodString;
  user: ZodOptional<ZodObject<{
     avatar: ZodOptional<ZodString>;
     createdAt: ZodOptional<ZodString>;
     description: ZodOptional<ZodString>;
     email: ZodOptional<ZodString>;
     followers: ZodOptional<ZodNumber>;
     following: ZodOptional<ZodNumber>;
     id: ZodString;
     isAdmin: ZodOptional<ZodBoolean>;
     location: ZodOptional<ZodString>;
     name: ZodOptional<ZodString>;
     website: ZodOptional<ZodString>;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized Gitea preset results.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `repos`: `ZodArray`\<`ZodObject`\<\{
     `content`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodObject`\<\{
        `content`: `ZodOptional`\<`ZodUnknown`\>;
        `url`: `ZodString`;
     \}, `$strip`\>\>\>;
     `createdAt`: `ZodOptional`\<`ZodString`\>;
     `defaultBranch`: `ZodOptional`\<`ZodString`\>;
     `desc`: `ZodOptional`\<`ZodString`\>;
     `forks`: `ZodNumber`;
     `fullName`: `ZodString`;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `id`: `ZodString`;
     `isArchived`: `ZodBoolean`;
     `isEmpty`: `ZodBoolean`;
     `isFork`: `ZodBoolean`;
     `isMirror`: `ZodBoolean`;
     `isPrivate`: `ZodBoolean`;
     `issues`: `ZodNumber`;
     `language`: `ZodOptional`\<`ZodString`\>;
     `openPullRequests`: `ZodNumber`;
     `owner`: `ZodString`;
     `pushedAt`: `ZodOptional`\<`ZodString`\>;
     `releases`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{
        `assets`: `ZodOptional`\<`ZodArray`\<...\>\>;
        `body`: `ZodOptional`\<`ZodString`\>;
        `createdAt`: `ZodOptional`\<`ZodString`\>;
        `isDraft`: `ZodBoolean`;
        `isPrerelease`: `ZodBoolean`;
        `name`: `ZodString`;
        `publishedAt`: `ZodOptional`\<`ZodString`\>;
        `tag`: `ZodString`;
        `url`: `ZodString`;
     \}, `$strip`\>\>\>;
     `releasesCount`: `ZodNumber`;
     `size`: `ZodOptional`\<`ZodNumber`\>;
     `stars`: `ZodNumber`;
     `tags`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `updatedAt`: `ZodOptional`\<`ZodString`\>;
     `url`: `ZodString`;
     `watchers`: `ZodNumber`;
  \}, `$strip`\>\>;
  `url`: `ZodString`;
  `user`: `ZodOptional`\<`ZodObject`\<\{
     `avatar`: `ZodOptional`\<`ZodString`\>;
     `createdAt`: `ZodOptional`\<`ZodString`\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `email`: `ZodOptional`\<`ZodString`\>;
     `followers`: `ZodOptional`\<`ZodNumber`\>;
     `following`: `ZodOptional`\<`ZodNumber`\>;
     `id`: `ZodString`;
     `isAdmin`: `ZodOptional`\<`ZodBoolean`\>;
     `location`: `ZodOptional`\<`ZodString`\>;
     `name`: `ZodOptional`\<`ZodString`\>;
     `website`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

***

### matchPatterns()

```ts
function matchPatterns(ids: string[], patterns?: string[]): string[];
```

Filter a list of names with positive/negative glob patterns such as
`['*', '!.github', 'wordpress-*']`.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `ids` | `string`[] | Candidate names. |
| `patterns?` | `string`[] | Glob patterns (prefix `!` excludes). |

#### Returns

`string`[]

Matching names.

***

### resolveGiteaContent()

```ts
function resolveGiteaContent(data: GiteaPresetData): Record<string, {
  input: string | string[];
  schema?: SchemaFn;
}>;
```

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`GiteaPresetData`](#giteapresetdata) |

#### Returns

`Record`\<`string`, \{
  `input`: `string` \| `string`[];
  `schema?`: `SchemaFn`;
\}\>

***

### setGiteaPreset()

```ts
function setGiteaPreset(data: GiteaPresetData): PresetDefinition<GiteaPresetResult>;
```

Create a reusable Gitea preset for `Collectium`.

Collects Gitea repositories (REST API v1), file contents, releases and profile
metadata with configurable discovery filters and content schema.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`GiteaPresetData`](#giteapresetdata) | Gitea preset options. |

#### Returns

`PresetDefinition`\<[`GiteaPresetResult`](#giteapresetresult)\>

Preset definition.

#### Example

```ts
const collectium = new Collectium({
  preset: {
    gitea: setGiteaPreset({
      url: 'https://gitea.example.com',
      user: 'acme',
      userType: 'org',
      token: process.env.GITEA_TOKEN,
    }),
  },
})
```

## Type Aliases

### GiteaCollectorConfig

```ts
type GiteaCollectorConfig = CollectiumConfig;
```

***

### GiteaCollectorOptions

```ts
type GiteaCollectorOptions = {
  config?: GiteaCollectorConfig;
  fetchImpl?: typeof fetch;
};
```

#### Properties

##### config?

```ts
config?: GiteaCollectorConfig;
```

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

***

### GiteaConfigMode

```ts
type GiteaConfigMode = "strict" | "loose";
```

***

### GiteaContentEntry

```ts
type GiteaContentEntry = {
  input: string | string[];
  schema?: SchemaFn;
};
```

#### Properties

##### input

```ts
input: string | string[];
```

##### schema?

```ts
schema?: SchemaFn;
```

***

### GiteaContentInputs

```ts
type GiteaContentInputs = Partial<Record<GiteaContentKey, string | string[]>>;
```

***

### GiteaContentKey

```ts
type GiteaContentKey = 
  | "config"
  | "package"
  | "readme"
  | "composer"
  | "security"
  | "contributing"
  | "support"
  | "codeOfConduct"
  | "logo"
  | "banner";
```

***

### GiteaContentToggle

```ts
type GiteaContentToggle = Partial<Record<GiteaContentKey, boolean>>;
```

***

### GiteaPresetData

```ts
type GiteaPresetData = {
  branch?: string;
  branchMode?: "fixed" | "repository";
  configMode?: GiteaConfigMode;
  configPath?: string[];
  configSchema?: SchemaFn;
  content?: GiteaContentToggle;
  contentInputs?: GiteaContentInputs;
  customType?: string[];
  excludeRepos?: string[];
  fetchImpl?: typeof fetch;
  hook?: {
     afterRepo?: (params: {
        data: GiteaRepo;
        opts: GiteaPresetData;
      }) => 
        | GiteaRepo
        | false
        | undefined
       | Promise<GiteaRepo | false | undefined>;
     filterRepo?: (params: {
        opts: GiteaPresetData;
        repo: GiteaRepoMeta;
     }) => boolean | Promise<boolean>;
     onContent?: (params: {
        content: unknown;
        id: string;
        opts: GiteaPresetData;
        path: string;
        url: string | undefined;
     }) => unknown | Promise<unknown>;
  };
  includeArchived?: boolean;
  includeForks?: boolean;
  includeUser?: boolean;
  maxPages?: number;
  releases?: boolean | "no-assets";
  repos?: string[];
  repoSource?: GiteaRepoSource;
  requestHeaders?: Record<string, string>;
  token?: string;
  url: string;
  user: string;
  userType?: "user" | "org";
  visibility?: "public" | "all";
};
```

#### Properties

##### branch?

```ts
branch?: string;
```

Fixed branch for content reads.

###### Default

```ts
'main'
```

##### branchMode?

```ts
branchMode?: "fixed" | "repository";
```

`fixed` uses `branch`; `repository` uses each repository's `default_branch`.

###### Default

```ts
'fixed'
```

##### configMode?

```ts
configMode?: GiteaConfigMode;
```

Config schema mode.

###### Default

```ts
'strict'
```

##### configPath?

```ts
configPath?: string[];
```

Repository config file path(s).

##### configSchema?

```ts
configSchema?: SchemaFn;
```

Custom schema for repository config files.

##### content?

```ts
content?: GiteaContentToggle;
```

Enable/disable content files fetched from each repository.

##### contentInputs?

```ts
contentInputs?: GiteaContentInputs;
```

Override candidate paths per content key.

##### customType?

```ts
customType?: string[];
```

Extra allowed project types for the config schema.

##### excludeRepos?

```ts
excludeRepos?: string[];
```

Exclude repositories by `owner/name`.

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

Optional fetch implementation (tests/custom transports).

##### hook?

```ts
hook?: {
  afterRepo?: (params: {
     data: GiteaRepo;
     opts: GiteaPresetData;
   }) => 
     | GiteaRepo
     | false
     | undefined
    | Promise<GiteaRepo | false | undefined>;
  filterRepo?: (params: {
     opts: GiteaPresetData;
     repo: GiteaRepoMeta;
  }) => boolean | Promise<boolean>;
  onContent?: (params: {
     content: unknown;
     id: string;
     opts: GiteaPresetData;
     path: string;
     url: string | undefined;
  }) => unknown | Promise<unknown>;
};
```

Hooks for repository content/lifecycle.

###### afterRepo?

```ts
afterRepo?: (params: {
  data: GiteaRepo;
  opts: GiteaPresetData;
}) => 
  | GiteaRepo
  | false
  | undefined
| Promise<GiteaRepo | false | undefined>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `data`: [`GiteaRepo`](#gitearepo); `opts`: [`GiteaPresetData`](#giteapresetdata); \} |
| `params.data` | [`GiteaRepo`](#gitearepo) |
| `params.opts` | [`GiteaPresetData`](#giteapresetdata) |

###### Returns

  \| [`GiteaRepo`](#gitearepo)
  \| `false`
  \| `undefined`
  \| `Promise`\<[`GiteaRepo`](#gitearepo) \| `false` \| `undefined`\>

###### filterRepo?

```ts
filterRepo?: (params: {
  opts: GiteaPresetData;
  repo: GiteaRepoMeta;
}) => boolean | Promise<boolean>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `opts`: [`GiteaPresetData`](#giteapresetdata); `repo`: [`GiteaRepoMeta`](#gitearepometa); \} |
| `params.opts` | [`GiteaPresetData`](#giteapresetdata) |
| `params.repo` | [`GiteaRepoMeta`](#gitearepometa) |

###### Returns

`boolean` \| `Promise`\<`boolean`\>

###### onContent?

```ts
onContent?: (params: {
  content: unknown;
  id: string;
  opts: GiteaPresetData;
  path: string;
  url: string | undefined;
}) => unknown | Promise<unknown>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `content`: `unknown`; `id`: `string`; `opts`: [`GiteaPresetData`](#giteapresetdata); `path`: `string`; `url`: `string` \| `undefined`; \} |
| `params.content` | `unknown` |
| `params.id` | `string` |
| `params.opts` | [`GiteaPresetData`](#giteapresetdata) |
| `params.path` | `string` |
| `params.url` | `string` \| `undefined` |

###### Returns

`unknown` \| `Promise`\<`unknown`\>

##### includeArchived?

```ts
includeArchived?: boolean;
```

Include archived repositories.

###### Default

```ts
true
```

##### includeForks?

```ts
includeForks?: boolean;
```

Include fork repositories.

###### Default

```ts
true
```

##### includeUser?

```ts
includeUser?: boolean;
```

Fetch user/org profile metadata.

###### Default

```ts
true
```

##### maxPages?

```ts
maxPages?: number;
```

Maximum repository listing pages (50 repositories per page).

###### Default

```ts
10
```

##### releases?

```ts
releases?: boolean | "no-assets";
```

Fetch releases (`true` / `'no-assets'`) or skip them (`false`).

###### Default

```ts
false
```

##### repos?

```ts
repos?: string[];
```

Repository name glob patterns (supports `!` exclusions).

###### Default

```ts
['*']
```

##### repoSource?

```ts
repoSource?: GiteaRepoSource;
```

Repository listing source.

###### Default

```ts
'auto'
```

##### requestHeaders?

```ts
requestHeaders?: Record<string, string>;
```

Extra request headers.

##### token?

```ts
token?: string;
```

Gitea access token. Recommended for private repositories and higher rate limits.

##### url

```ts
url: string;
```

Base URL of the Gitea instance (for example `https://gitea.com` or `https://git.example.com/gitea`).

##### user

```ts
user: string;
```

Gitea user or organization login.

##### userType?

```ts
userType?: "user" | "org";
```

###### Default

```ts
'user'
```

##### visibility?

```ts
visibility?: "public" | "all";
```

Visibility filter.

###### Default

```ts
'all'
```

***

### GiteaPresetResult

```ts
type GiteaPresetResult = {
  repos: GiteaRepo[];
  url: string;
  user?: GiteaUser;
};
```

#### Properties

##### repos

```ts
repos: GiteaRepo[];
```

##### url

```ts
url: string;
```

##### user?

```ts
user?: GiteaUser;
```

***

### GiteaRepo

```ts
type GiteaRepo = {
  content?: Record<string, {
     content?: unknown;
     url: string;
  }>;
  createdAt?: string;
  defaultBranch?: string;
  desc?: string;
  forks: number;
  fullName: string;
  homepage?: string;
  id: string;
  isArchived: boolean;
  isEmpty: boolean;
  isFork: boolean;
  isMirror: boolean;
  isPrivate: boolean;
  issues: number;
  language?: string;
  openPullRequests: number;
  owner: string;
  pushedAt?: string;
  releases?: {
     assets?: {
        createdAt?: string;
        downloads: number;
        downloadURL?: string;
        id: number;
        name: string;
        size: number;
     }[];
     body?: string;
     createdAt?: string;
     isDraft: boolean;
     isPrerelease: boolean;
     name: string;
     publishedAt?: string;
     tag: string;
     url: string;
  }[];
  releasesCount: number;
  size?: number;
  stars: number;
  tags?: string[];
  updatedAt?: string;
  url: string;
  watchers: number;
};
```

#### Properties

##### content?

```ts
content?: Record<string, {
  content?: unknown;
  url: string;
}>;
```

##### createdAt?

```ts
createdAt?: string;
```

##### defaultBranch?

```ts
defaultBranch?: string;
```

##### desc?

```ts
desc?: string;
```

##### forks

```ts
forks: number;
```

##### fullName

```ts
fullName: string;
```

##### homepage?

```ts
homepage?: string;
```

##### id

```ts
id: string;
```

##### isArchived

```ts
isArchived: boolean;
```

##### isEmpty

```ts
isEmpty: boolean;
```

##### isFork

```ts
isFork: boolean;
```

##### isMirror

```ts
isMirror: boolean;
```

##### isPrivate

```ts
isPrivate: boolean;
```

##### issues

```ts
issues: number;
```

##### language?

```ts
language?: string;
```

##### openPullRequests

```ts
openPullRequests: number;
```

##### owner

```ts
owner: string;
```

##### pushedAt?

```ts
pushedAt?: string;
```

##### releases?

```ts
releases?: {
  assets?: {
     createdAt?: string;
     downloads: number;
     downloadURL?: string;
     id: number;
     name: string;
     size: number;
  }[];
  body?: string;
  createdAt?: string;
  isDraft: boolean;
  isPrerelease: boolean;
  name: string;
  publishedAt?: string;
  tag: string;
  url: string;
}[];
```

###### assets?

```ts
assets?: {
  createdAt?: string;
  downloads: number;
  downloadURL?: string;
  id: number;
  name: string;
  size: number;
}[];
```

###### body?

```ts
body?: string;
```

###### createdAt?

```ts
createdAt?: string;
```

###### isDraft

```ts
isDraft: boolean;
```

###### isPrerelease

```ts
isPrerelease: boolean;
```

###### name

```ts
name: string;
```

###### publishedAt?

```ts
publishedAt?: string;
```

###### tag

```ts
tag: string;
```

###### url

```ts
url: string;
```

##### releasesCount

```ts
releasesCount: number;
```

##### size?

```ts
size?: number;
```

##### stars

```ts
stars: number;
```

##### tags?

```ts
tags?: string[];
```

##### updatedAt?

```ts
updatedAt?: string;
```

##### url

```ts
url: string;
```

##### watchers

```ts
watchers: number;
```

***

### GiteaRepoMeta

```ts
type GiteaRepoMeta = Omit<GiteaRepo, "content" | "releases">;
```

***

### GiteaRepoSource

```ts
type GiteaRepoSource = "auto" | "authenticated" | "user" | "org";
```

***

### GiteaUser

```ts
type GiteaUser = {
  avatar?: string;
  createdAt?: string;
  description?: string;
  email?: string;
  followers?: number;
  following?: number;
  id: string;
  isAdmin?: boolean;
  location?: string;
  name?: string;
  website?: string;
};
```

#### Properties

##### avatar?

```ts
avatar?: string;
```

##### createdAt?

```ts
createdAt?: string;
```

##### description?

```ts
description?: string;
```

##### email?

```ts
email?: string;
```

##### followers?

```ts
followers?: number;
```

##### following?

```ts
following?: number;
```

##### id

```ts
id: string;
```

##### isAdmin?

```ts
isAdmin?: boolean;
```

##### location?

```ts
location?: string;
```

##### name?

```ts
name?: string;
```

##### website?

```ts
website?: string;
```

## References

### default

Renames and re-exports [setGiteaPreset](#setgiteapreset)
