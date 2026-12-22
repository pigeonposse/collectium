# `@collectium/preset-github` - API documentation

## Classes

### GitHub

Collect metadata for one or more GitHub targets.

Each key in `GitHubOpts` is collected independently and exposed by the same key
in the result returned by [GitHub.get](#get).

#### Extends

- `CollectiumSuper`\<`GitHubOpts`, `string`\>

#### Constructors

##### Constructor

```ts
new GitHub(opts: GitHubOpts, config?: CollectiumConfig): GitHub;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `opts` | `GitHubOpts` |
| `config?` | `CollectiumConfig` |

###### Returns

[`GitHub`](#github)

###### Overrides

`CollectiumSuper<GitHubOpts, string>.constructor`

#### Methods

##### filter()

```ts
filter(index: string): Sort<{
  content?:   | Record<string, {
     content?: any;
     url: string;
   }>
     | {
   [key: string]: {
     content?: any;
     url: string;
   };
   };
  createdAt?: string;
  defaultBranch?: string;
  desc?: string;
  forks: number;
  fullName: string;
  homepage?: string;
  id: string;
  isArchived: boolean;
  isDisabled: boolean;
  isFork: boolean;
  isPinned: boolean;
  isPrivate: boolean;
  issues: number;
  isTemplate: boolean;
  language?: string;
  license?: {
     key?: string;
     name?: string;
     url?: string;
  };
  owner: string;
  pushedAt?: string;
  releases?: {
     assets?: {
        createdAt: string;
        downloads: number;
        downloadURL: string;
        id: number;
        name: string;
        size: number;
        updatedAt: string;
     }[];
     createdAt: string;
     name: string;
     publishedAt: string;
     tag: string;
     url: string;
  }[];
  size?: number;
  stargazers: number;
  tags?: string[];
  updatedAt?: string;
  url: string;
  watchers: number;
}[]>;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `index` | `string` |

###### Returns

`Sort`\<\{
  `content?`:   \| `Record`\<`string`, \{
     `content?`: `any`;
     `url`: `string`;
   \}\>
     \| \{
   \[`key`: `string`\]: \{
     `content?`: `any`;
     `url`: `string`;
   \};
   \};
  `createdAt?`: `string`;
  `defaultBranch?`: `string`;
  `desc?`: `string`;
  `forks`: `number`;
  `fullName`: `string`;
  `homepage?`: `string`;
  `id`: `string`;
  `isArchived`: `boolean`;
  `isDisabled`: `boolean`;
  `isFork`: `boolean`;
  `isPinned`: `boolean`;
  `isPrivate`: `boolean`;
  `issues`: `number`;
  `isTemplate`: `boolean`;
  `language?`: `string`;
  `license?`: \{
     `key?`: `string`;
     `name?`: `string`;
     `url?`: `string`;
  \};
  `owner`: `string`;
  `pushedAt?`: `string`;
  `releases?`: \{
     `assets?`: \{
        `createdAt`: `string`;
        `downloads`: `number`;
        `downloadURL`: `string`;
        `id`: `number`;
        `name`: `string`;
        `size`: `number`;
        `updatedAt`: `string`;
     \}[];
     `createdAt`: `string`;
     `name`: `string`;
     `publishedAt`: `string`;
     `tag`: `string`;
     `url`: `string`;
  \}[];
  `size?`: `number`;
  `stargazers`: `number`;
  `tags?`: `string`[];
  `updatedAt?`: `string`;
  `url`: `string`;
  `watchers`: `number`;
\}[]\>

##### get()

```ts
get(): Promise<{
  data: Record<string, {
     repo?: {
        content?:   | Record<string, {
           content?: any;
           url: string;
         }>
           | {
         [key: string]: {
           content?: any;
           url: string;
         };
         };
        createdAt?: string;
        defaultBranch?: string;
        desc?: string;
        forks: number;
        fullName: string;
        homepage?: string;
        id: string;
        isArchived: boolean;
        isDisabled: boolean;
        isFork: boolean;
        isPinned: boolean;
        isPrivate: boolean;
        issues: number;
        isTemplate: boolean;
        language?: string;
        license?: {
           key?: string;
           name?: string;
           url?: string;
        };
        owner: string;
        pushedAt?: string;
        releases?: {
           assets?: ... | ...;
           createdAt: string;
           name: string;
           publishedAt: string;
           tag: string;
           url: string;
        }[];
        size?: number;
        stargazers: number;
        tags?: string[];
        updatedAt?: string;
        url: string;
        watchers: number;
     }[];
     user?: {
        avatar: string;
        blog?: string;
        description?: string;
        email?: string;
        followers: number;
        funding?: {
           provider:   | "custom"
              | "opencollective"
              | "github"
              | "kofi"
              | "polar"
              | "tidelift"
              | "patreon";
           url: string;
        }[];
        id: string;
        name?: string;
        publicRepos: number;
        social?: {
           provider: "custom" | "twitter" | "instagram" | "medium" | "opencollective";
           url: string;
        }[];
        teams?: {
           desc?: string;
           members: {
              avatar: ...;
              desc?: ...;
              github: ...;
              homepage: ...;
              location?: ...;
              login: ...;
              name?: ...;
           }[];
           name: string;
           slug: string;
        }[];
     };
  }>;
  rate:   | false
     | {
     limit: number;
     remaining: number;
     reset: number;
     used: number;
   };
}>;
```

###### Returns

`Promise`\<\{
  `data`: `Record`\<`string`, \{
     `repo?`: \{
        `content?`:   \| `Record`\<`string`, \{
           `content?`: `any`;
           `url`: `string`;
         \}\>
           \| \{
         \[`key`: `string`\]: \{
           `content?`: `any`;
           `url`: `string`;
         \};
         \};
        `createdAt?`: `string`;
        `defaultBranch?`: `string`;
        `desc?`: `string`;
        `forks`: `number`;
        `fullName`: `string`;
        `homepage?`: `string`;
        `id`: `string`;
        `isArchived`: `boolean`;
        `isDisabled`: `boolean`;
        `isFork`: `boolean`;
        `isPinned`: `boolean`;
        `isPrivate`: `boolean`;
        `issues`: `number`;
        `isTemplate`: `boolean`;
        `language?`: `string`;
        `license?`: \{
           `key?`: `string`;
           `name?`: `string`;
           `url?`: `string`;
        \};
        `owner`: `string`;
        `pushedAt?`: `string`;
        `releases?`: \{
           `assets?`: ... \| ...;
           `createdAt`: `string`;
           `name`: `string`;
           `publishedAt`: `string`;
           `tag`: `string`;
           `url`: `string`;
        \}[];
        `size?`: `number`;
        `stargazers`: `number`;
        `tags?`: `string`[];
        `updatedAt?`: `string`;
        `url`: `string`;
        `watchers`: `number`;
     \}[];
     `user?`: \{
        `avatar`: `string`;
        `blog?`: `string`;
        `description?`: `string`;
        `email?`: `string`;
        `followers`: `number`;
        `funding?`: \{
           `provider`:   \| `"custom"`
              \| `"opencollective"`
              \| `"github"`
              \| `"kofi"`
              \| `"polar"`
              \| `"tidelift"`
              \| `"patreon"`;
           `url`: `string`;
        \}[];
        `id`: `string`;
        `name?`: `string`;
        `publicRepos`: `number`;
        `social?`: \{
           `provider`: `"custom"` \| `"twitter"` \| `"instagram"` \| `"medium"` \| `"opencollective"`;
           `url`: `string`;
        \}[];
        `teams?`: \{
           `desc?`: `string`;
           `members`: \{
              `avatar`: ...;
              `desc?`: ...;
              `github`: ...;
              `homepage`: ...;
              `location?`: ...;
              `login`: ...;
              `name?`: ...;
           \}[];
           `name`: `string`;
           `slug`: `string`;
        \}[];
     \};
  \}\>;
  `rate`:   \| `false`
     \| \{
     `limit`: `number`;
     `remaining`: `number`;
     `reset`: `number`;
     `used`: `number`;
   \};
\}\>

##### getRateLimit()

```ts
getRateLimit(): Promise<
  | false
  | {
  core?: {
     limit: number;
     remaining: number;
     reset: number;
     used: number;
  };
}
| undefined>;
```

###### Returns

`Promise`\<
  \| `false`
  \| \{
  `core?`: \{
     `limit`: `number`;
     `remaining`: `number`;
     `reset`: `number`;
     `used`: `number`;
  \};
\}
  \| `undefined`\>

#### Properties

| Property | Type | Description | Inherited from |
| ------ | ------ | ------ | ------ |
| <a id="property-config"></a> `config` | `CollectiumConfig` | Configuration | `CollectiumSuper.config` |
| <a id="property-controller"></a> `controller` | `AbortController` | Controller for Fetch petitions. Use for abort or get the signal | `CollectiumSuper.controller` |
| <a id="property-data"></a> `data` | \| \{ `data`: `Record`\<`string`, \{ `repo?`: \{ `content?`: \| `Record`\<`string`, \{ `content?`: `any`; `url`: `string`; \}\> \| \{ \[`key`: `string`\]: \{ `content?`: `any`; `url`: `string`; \}; \}; `createdAt?`: `string`; `defaultBranch?`: `string`; `desc?`: `string`; `forks`: `number`; `fullName`: `string`; `homepage?`: `string`; `id`: `string`; `isArchived`: `boolean`; `isDisabled`: `boolean`; `isFork`: `boolean`; `isPinned`: `boolean`; `isPrivate`: `boolean`; `issues`: `number`; `isTemplate`: `boolean`; `language?`: `string`; `license?`: \{ `key?`: `string`; `name?`: `string`; `url?`: `string`; \}; `owner`: `string`; `pushedAt?`: `string`; `releases?`: \{ `assets?`: ... \| ...; `createdAt`: `string`; `name`: `string`; `publishedAt`: `string`; `tag`: `string`; `url`: `string`; \}[]; `size?`: `number`; `stargazers`: `number`; `tags?`: `string`[]; `updatedAt?`: `string`; `url`: `string`; `watchers`: `number`; \}[]; `user?`: \{ `avatar`: `string`; `blog?`: `string`; `description?`: `string`; `email?`: `string`; `followers`: `number`; `funding?`: \{ `provider`: \| `"custom"` \| `"opencollective"` \| `"github"` \| `"kofi"` \| `"polar"` \| `"tidelift"` \| `"patreon"`; `url`: `string`; \}[]; `id`: `string`; `name?`: `string`; `publicRepos`: `number`; `social?`: \{ `provider`: `"custom"` \| `"twitter"` \| `"instagram"` \| `"medium"` \| `"opencollective"`; `url`: `string`; \}[]; `teams?`: \{ `desc?`: `string`; `members`: \{ `avatar`: ...; `desc?`: ...; `github`: ...; `homepage`: ...; `location?`: ...; `login`: ...; `name?`: ...; \}[]; `name`: `string`; `slug`: `string`; \}[]; \}; \}\>; `rate`: \| `false` \| \{ `limit`: `number`; `remaining`: `number`; `reset`: `number`; `used`: `number`; \}; \} \| `undefined` | - | - |
| <a id="property-error"></a> `Error` | \{ new (`message`: `string`, `data?`: \{ `e`: `unknown`; `props?`: `Record`\<`string`, `unknown`\>; \}): \{ `cause?`: `unknown`; `data`: \| \{ `e`: `unknown`; `props?`: `Record`\<`string`, `unknown`\>; \} \| `undefined`; `message`: `string`; `name`: `string`; `stack?`: `string`; \}; `stackTraceLimit`: `number`; `captureStackTrace`(`targetObject`: `object`, `constructorOpt?`: `Function`): `void`; `isError`(`error`: `unknown`): `error is Error`; `prepareStackTrace`(`err`: `Error`, `stackTraces`: `CallSite`[]): `any`; \} | Error class | `CollectiumSuper.Error` |
| `Error.stackTraceLimit` | `number` | - | - |
| `Error.captureStackTrace` | (`targetObject`: `object`, `constructorOpt?`: `Function`) => `void` | - | - |
| `Error.isError` | (`error`: `unknown`) => `error is Error` | - | - |
| `Error.prepareStackTrace` | (`err`: `Error`, `stackTraces`: `CallSite`[]) => `any` | - | - |
| <a id="property-error_id"></a> `ERROR_ID` | `CreateUppercaseKeyValueObject`\<`string`\> & \{ `SCHEMA_VALIDATION`: `"SCHEMA_VALIDATION"`; \} | Object with ERROR IDS | `CollectiumSuper.ERROR_ID` |
| <a id="property-opts"></a> `opts` | `Opts` | Options | `CollectiumSuper.opts` |
| <a id="property-schema"></a> `schema` | \{ `content`: \| \{ \[`key`: `string`\]: `ZodObject`\<\{ `content`: \| `ZodAnyType` \| `ZodOptional`\<`ZodUnion`\<readonly \[`ZodString`, `ZodPipe`\<`ZodObject`\<..., ...\>, `ZodTransform`\<..., ...\>\>\]\>\>; `url`: `ZodString`; \}, `$strip`\>; \} \| `undefined`; `res`: `ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `content`: ... \| ...; `createdAt`: `ZodOptional`\<...\>; `defaultBranch`: `ZodOptional`\<...\>; `desc`: `ZodOptional`\<...\>; `forks`: `ZodNumber`; `fullName`: `ZodString`; `homepage`: `ZodOptional`\<...\>; `id`: `ZodString`; `isArchived`: `ZodBoolean`; `isDisabled`: `ZodBoolean`; `isFork`: `ZodBoolean`; `isPinned`: `ZodBoolean`; `isPrivate`: `ZodBoolean`; `issues`: `ZodNumber`; `isTemplate`: `ZodBoolean`; `language`: `ZodOptional`\<...\>; `license`: `ZodOptional`\<...\>; `owner`: `ZodString`; `pushedAt`: `ZodOptional`\<...\>; `releases`: `ZodOptional`\<...\>; `size`: `ZodOptional`\<...\>; `stargazers`: `ZodNumber`; `tags`: `ZodOptional`\<...\>; `updatedAt`: `ZodOptional`\<...\>; `url`: `ZodString`; `watchers`: `ZodNumber`; \}, `$strip`\>\>\>; `user`: `ZodOptional`\<`ZodObject`\<\{ `avatar`: `ZodString`; `blog`: `ZodOptional`\<`ZodString`\>; `description`: `ZodOptional`\<`ZodString`\>; `email`: `ZodOptional`\<`ZodString`\>; `followers`: `ZodNumber`; `funding`: `ZodOptional`\<`ZodArray`\<...\>\>; `id`: `ZodString`; `name`: `ZodOptional`\<`ZodString`\>; `publicRepos`: `ZodNumber`; `social`: `ZodOptional`\<`ZodArray`\<...\>\>; `teams`: `ZodOptional`\<`ZodArray`\<...\>\>; \}, `$strip`\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>\]\>; \}, `$strip`\>; \} | - | - |
| `schema.content` | \| \{ \[`key`: `string`\]: `ZodObject`\<\{ `content`: \| `ZodAnyType` \| `ZodOptional`\<`ZodUnion`\<readonly \[`ZodString`, `ZodPipe`\<`ZodObject`\<..., ...\>, `ZodTransform`\<..., ...\>\>\]\>\>; `url`: `ZodString`; \}, `$strip`\>; \} \| `undefined` | - | - |
| `schema.res` | `ZodObject`\<\{ `data`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{ `repo`: `ZodOptional`\<`ZodArray`\<`ZodObject`\<\{ `content`: ... \| ...; `createdAt`: `ZodOptional`\<...\>; `defaultBranch`: `ZodOptional`\<...\>; `desc`: `ZodOptional`\<...\>; `forks`: `ZodNumber`; `fullName`: `ZodString`; `homepage`: `ZodOptional`\<...\>; `id`: `ZodString`; `isArchived`: `ZodBoolean`; `isDisabled`: `ZodBoolean`; `isFork`: `ZodBoolean`; `isPinned`: `ZodBoolean`; `isPrivate`: `ZodBoolean`; `issues`: `ZodNumber`; `isTemplate`: `ZodBoolean`; `language`: `ZodOptional`\<...\>; `license`: `ZodOptional`\<...\>; `owner`: `ZodString`; `pushedAt`: `ZodOptional`\<...\>; `releases`: `ZodOptional`\<...\>; `size`: `ZodOptional`\<...\>; `stargazers`: `ZodNumber`; `tags`: `ZodOptional`\<...\>; `updatedAt`: `ZodOptional`\<...\>; `url`: `ZodString`; `watchers`: `ZodNumber`; \}, `$strip`\>\>\>; `user`: `ZodOptional`\<`ZodObject`\<\{ `avatar`: `ZodString`; `blog`: `ZodOptional`\<`ZodString`\>; `description`: `ZodOptional`\<`ZodString`\>; `email`: `ZodOptional`\<`ZodString`\>; `followers`: `ZodNumber`; `funding`: `ZodOptional`\<`ZodArray`\<...\>\>; `id`: `ZodString`; `name`: `ZodOptional`\<`ZodString`\>; `publicRepos`: `ZodNumber`; `social`: `ZodOptional`\<`ZodArray`\<...\>\>; `teams`: `ZodOptional`\<`ZodArray`\<...\>\>; \}, `$strip`\>\>; \}, `$strip`\>\>; `rate`: `ZodUnion`\<readonly \[`ZodObject`\<\{ `limit`: `ZodNumber`; `remaining`: `ZodNumber`; `reset`: `ZodNumber`; `used`: `ZodNumber`; \}, `$strip`\>, `ZodLiteral`\<`false`\>\]\>; \}, `$strip`\> | - | - |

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
     status: ZodDefault<ZodString>;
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
     `status`: `ZodDefault`\<`ZodString`\>;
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

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | `any` |
| `opts` | \{ `customType?`: `string`[]; \} |
| `opts.customType?` | `string`[] |

#### Returns

`any`

***

### isImagePath()

```ts
function isImagePath(path: string): boolean;
```

Check whether a path points to an image file.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `path` | `string` | File path or URL path. |

#### Returns

`boolean`

True when the path has a supported image extension.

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

### setGithubPreset()

```ts
function setGithubPreset(data: GithubPresetData): PresetDefinition<GitHubPresetResult>;
```

Create a reusable GitHub preset for `Collectium`.

The preset owns the GitHub collector (REST + GraphQL with native fetch),
repository listing filters, content schema, config derivation and result
schema. Register it under any key:

```ts
const collectium = new Collectium({
  preset: {
    github: setGithubPreset({ user: 'pigeonposse', userType: 'org' }),
  },
})
```

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`GithubPresetData`](#githubpresetdata) | GitHub preset options. |

#### Returns

`PresetDefinition`\<[`GitHubPresetResult`](#githubpresetresult)\>

Preset definition.

## Type Aliases

### Data

```ts
type Data = GithubPresetData;
```

***

### GithubConfigMode

```ts
type GithubConfigMode = "strict" | "loose";
```

***

### GithubContentInputs

```ts
type GithubContentInputs = Partial<Record<GithubContentKey, string | string[]>>;
```

***

### GithubContentKey

```ts
type GithubContentKey = 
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

### GithubContentToggle

```ts
type GithubContentToggle = Partial<Record<GithubContentKey, boolean>>;
```

***

### GitHubOpts

```ts
type GitHubOpts = {
  branch?: string;
  branchMode?: GitHubBranchMode;
  concurrency?: number;
  content?: Record<string, 
     | {
     input: Input;
     schema?: SchemaFn;
   }
    | Input>;
  contributor?: string;
  excludeRepos?: string[];
  fetchImpl?: typeof fetch;
  hook?: {
     afterRepo?: (params: {
        data: RepoRes[number];
        opts: GitHubOpts;
     }) => Response<RepoRes[number] | ResponseVoid | false>;
     filterRepo?: (params: {
        opts: GitHubOpts;
        repo: RepoMeta;
     }) => Response<boolean>;
     onContent?: (params: {
        content: Content;
        id: string;
        opts: GitHubOpts;
        path: string;
        url: string | undefined;
     }) => Response<Content | ResponseVoid>;
  };
  includeArchived?: boolean;
  includeDisabled?: boolean;
  includeForks?: boolean;
  includeFunding?: boolean;
  includePinned?: boolean;
  includeRateLimit?: boolean;
  includeSocial?: boolean;
  includeTeams?: boolean;
  includeUser?: boolean;
  maxPages?: number;
  releases?: boolean | "no-assets";
  repos?: string[];
  repoSource?: GitHubRepoSource;
  requestHeaders?: Record<string, string>;
  token?: string;
  user: string;
  userType?: "user" | "org";
  visibility?: GitHubVisibility;
};
```

#### Properties

##### branch?

```ts
branch?: string;
```

Default branch used when `branchMode` is `fixed`.

###### Default

```ts
'main'
```

##### branchMode?

```ts
branchMode?: GitHubBranchMode;
```

Use a fixed branch (`branch`) or each repository's `default_branch`.

###### Default

```ts
'fixed'
```

##### concurrency?

```ts
concurrency?: number;
```

Maximum number of repositories processed in parallel.
Use `1` to serialize all requests per repository and avoid secondary rate limits.

###### Default

```ts
4
```

##### content?

```ts
content?: Record<string, 
  | {
  input: Input;
  schema?: SchemaFn;
}
| Input>;
```

Get repository content data.

###### Default

```ts
{ package: 'package.json' }
```

##### contributor?

```ts
contributor?: string;
```

Only include repositories where this login appears in contributors.

##### excludeRepos?

```ts
excludeRepos?: string[];
```

Exclude repositories by `owner/name`.

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

Optional custom fetch implementation (useful for tests or custom transports).

##### hook?

```ts
hook?: {
  afterRepo?: (params: {
     data: RepoRes[number];
     opts: GitHubOpts;
  }) => Response<RepoRes[number] | ResponseVoid | false>;
  filterRepo?: (params: {
     opts: GitHubOpts;
     repo: RepoMeta;
  }) => Response<boolean>;
  onContent?: (params: {
     content: Content;
     id: string;
     opts: GitHubOpts;
     path: string;
     url: string | undefined;
  }) => Response<Content | ResponseVoid>;
};
```

Hooks for collection lifecycle.

###### afterRepo?

```ts
afterRepo?: (params: {
  data: RepoRes[number];
  opts: GitHubOpts;
}) => Response<RepoRes[number] | ResponseVoid | false>;
```

Hook for after getting repository data. Return `false` to discard the repo.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `data`: [`RepoRes`](#repores)\[`number`\]; `opts`: [`GitHubOpts`](#githubopts); \} |
| `params.data` | [`RepoRes`](#repores)\[`number`\] |
| `params.opts` | [`GitHubOpts`](#githubopts) |

###### Returns

`Response`\<[`RepoRes`](#repores)\[`number`\] \| `ResponseVoid` \| `false`\>

###### filterRepo?

```ts
filterRepo?: (params: {
  opts: GitHubOpts;
  repo: RepoMeta;
}) => Response<boolean>;
```

Filter repositories before content and releases are requested.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `opts`: [`GitHubOpts`](#githubopts); `repo`: [`RepoMeta`](#repometa); \} |
| `params.opts` | [`GitHubOpts`](#githubopts) |
| `params.repo` | [`RepoMeta`](#repometa) |

###### Returns

`Response`\<`boolean`\>

###### onContent?

```ts
onContent?: (params: {
  content: Content;
  id: string;
  opts: GitHubOpts;
  path: string;
  url: string | undefined;
}) => Response<Content | ResponseVoid>;
```

Hook for each repo file.

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `params` | \{ `content`: `Content`; `id`: `string`; `opts`: [`GitHubOpts`](#githubopts); `path`: `string`; `url`: `string` \| `undefined`; \} |
| `params.content` | `Content` |
| `params.id` | `string` |
| `params.opts` | [`GitHubOpts`](#githubopts) |
| `params.path` | `string` |
| `params.url` | `string` \| `undefined` |

###### Returns

`Response`\<`Content` \| `ResponseVoid`\>

##### includeArchived?

```ts
includeArchived?: boolean;
```

Include archived repositories.

###### Default

```ts
true
```

##### includeDisabled?

```ts
includeDisabled?: boolean;
```

Include disabled repositories.

###### Default

```ts
true
```

##### includeForks?

```ts
includeForks?: boolean;
```

Include forked repositories.

###### Default

```ts
true
```

##### includeFunding?

```ts
includeFunding?: boolean;
```

Include FUNDING.yml data.

###### Default

```ts
true
```

##### includePinned?

```ts
includePinned?: boolean;
```

Include pinned repositories from GraphQL.

###### Default

```ts
true
```

##### includeRateLimit?

```ts
includeRateLimit?: boolean;
```

Request the rate limit endpoint.

###### Default

```ts
true
```

##### includeSocial?

```ts
includeSocial?: boolean;
```

Include social accounts.

###### Default

```ts
true
```

##### includeTeams?

```ts
includeTeams?: boolean;
```

Include organization teams and members.

###### Default

```ts
true
```

##### includeUser?

```ts
includeUser?: boolean;
```

Include profile metadata.

###### Default

```ts
true
```

##### maxPages?

```ts
maxPages?: number;
```

Maximum number of pages (100 repositories per page) fetched from GitHub.

###### Default

```ts
10
```

##### releases?

```ts
releases?: boolean | "no-assets";
```

List release repositories.
- `true`: active
- `false`: disabled
- `'no-assets'`: omit release assets

###### Default

```ts
false
```

##### repos?

```ts
repos?: string[];
```

List the IDs/patterns of repositories to get.

###### Default

```ts
['*']
```

###### Examples

```ts
['!.github']
```

```ts
['wordpress-*']
```

##### repoSource?

```ts
repoSource?: GitHubRepoSource;
```

Repository listing endpoint.
- `auto`: authenticated endpoint with token, public user endpoint without token.
- `authenticated`: `GET /user/repos`.
- `user`: `GET /users/{user}/repos`.
- `org`: `GET /orgs/{org}/repos`.

###### Default

```ts
'auto'
```

##### requestHeaders?

```ts
requestHeaders?: Record<string, string>;
```

Extra headers for GitHub requests.

###### Default

```ts
{ 'X-GitHub-Api-Version': '2022-11-28' }
```

##### token?

```ts
token?: string;
```

GitHub token for authenticated requests

##### user

```ts
user: string;
```

User ID or Organization ID of GitHub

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
visibility?: GitHubVisibility;
```

Visibility filter. `public` uses the public endpoint parameter and also filters defensively.

###### Default

```ts
'all'
```

***

### GithubPresetData

```ts
type GithubPresetData = Omit<GitHubOpts, "content" | "fetchImpl"> & {
  configMode?: GithubConfigMode;
  configPath?: string[];
  configSchema?: SchemaFn;
  content?: GithubContentToggle;
  contentInputs?: GithubContentInputs;
  customType?: string[];
};
```

#### Type Declaration

| Name | Type | Description |
| ------ | ------ | ------ |
| `configMode?` | [`GithubConfigMode`](#githubconfigmode) | `strict` validates all known fields and rejects unknown ones; `loose` accepts extra fields, `web` arrays, string types, license strings and paths. **Default** `'strict'` |
| `configPath?` | `string`[] | Configuration file path(s). Exact paths with extension are respected; paths without extension try `.yml` and `.yaml`. **Default** ['`.${user}.yml`', '`.${user}.yaml`'] derived from `data.user` |
| `configSchema?` | `SchemaFn` | Completely custom schema for the repository config file. |
| `content?` | [`GithubContentToggle`](#githubcontenttoggle) | Enable or disable content files fetched from each repository. All files are enabled by default. |
| `contentInputs?` | [`GithubContentInputs`](#githubcontentinputs) | Override candidate paths for a content key. |
| `customType?` | `string`[] | Extra allowed project types for the `web` configuration schema. |

***

### GitHubPresetResult

```ts
type GitHubPresetResult = {
  rate: GitHubRateLimit | false;
  repos: RepoRes;
  user?: UserRes;
};
```

#### Properties

##### rate

```ts
rate: GitHubRateLimit | false;
```

##### repos

```ts
repos: RepoRes;
```

##### user?

```ts
user?: UserRes;
```

***

### GitHubRateLimit

```ts
type GitHubRateLimit = {
  limit: number;
  remaining: number;
  reset: number;
  used: number;
};
```

#### Properties

##### limit

```ts
limit: number;
```

##### remaining

```ts
remaining: number;
```

##### reset

```ts
reset: number;
```

##### used

```ts
used: number;
```

***

### RepoMeta

```ts
type RepoMeta = Omit<RepoRes[number], "content" | "releases">;
```

***

### RepoRes

```ts
type RepoRes = {
  content?: Record<string, {
     content?: Any;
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
  isDisabled: boolean;
  isFork: boolean;
  isPinned: boolean;
  isPrivate: boolean;
  issues: number;
  isTemplate: boolean;
  language?: string;
  license?: {
     key?: string;
     name?: string;
     url?: string;
  };
  owner: string;
  pushedAt?: string;
  releases?: {
     assets?: {
        createdAt: string;
        downloads: number;
        downloadURL: string;
        id: number;
        name: string;
        size: number;
        updatedAt: string;
     }[];
     createdAt: string;
     name: string;
     publishedAt: string;
     tag: string;
     url: string;
  }[];
  size?: number;
  stargazers: number;
  tags?: string[];
  updatedAt?: string;
  url: string;
  watchers: number;
}[];
```

#### Type Declaration

| Name | Type |
| ------ | ------ |
| `content?` | `Record`\<`string`, \{ `content?`: `Any`; `url`: `string`; \}\> |
| `createdAt?` | `string` |
| `defaultBranch?` | `string` |
| `desc?` | `string` |
| `forks` | `number` |
| `fullName` | `string` |
| `homepage?` | `string` |
| `id` | `string` |
| `isArchived` | `boolean` |
| `isDisabled` | `boolean` |
| `isFork` | `boolean` |
| `isPinned` | `boolean` |
| `isPrivate` | `boolean` |
| `issues` | `number` |
| `isTemplate` | `boolean` |
| `language?` | `string` |
| `license?` | \{ `key?`: `string`; `name?`: `string`; `url?`: `string`; \} |
| `license.key?` | `string` |
| `license.name?` | `string` |
| `license.url?` | `string` |
| `owner` | `string` |
| `pushedAt?` | `string` |
| `releases?` | \{ `assets?`: \{ `createdAt`: `string`; `downloads`: `number`; `downloadURL`: `string`; `id`: `number`; `name`: `string`; `size`: `number`; `updatedAt`: `string`; \}[]; `createdAt`: `string`; `name`: `string`; `publishedAt`: `string`; `tag`: `string`; `url`: `string`; \}[] |
| `size?` | `number` |
| `stargazers` | `number` |
| `tags?` | `string`[] |
| `updatedAt?` | `string` |
| `url` | `string` |
| `watchers` | `number` |

***

### UserRes

```ts
type UserRes = ZodInfer<GitHubUser["schema"]["res"]>;
```

## References

### default

Renames and re-exports [setGithubPreset](#setgithubpreset)
