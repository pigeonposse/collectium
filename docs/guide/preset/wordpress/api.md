# `@collectium/preset-wordpress` - API documentation

## Classes

### WordPressCollector

Collector for WordPress.org plugin and theme metadata.

#### Constructors

##### Constructor

```ts
new WordPressCollector(data: WordPressPresetData, opts?: WordPressCollectorOptions): WordPressCollector;
```

###### Parameters

| Parameter | Type |
| ------ | ------ |
| `data` | [`WordPressPresetData`](#wordpresspresetdata) |
| `opts?` | [`WordPressCollectorOptions`](#wordpresscollectoroptions) |

###### Returns

[`WordPressCollector`](#wordpresscollector)

#### Methods

##### clearCache()

```ts
clearCache(): void;
```

###### Returns

`void`

##### get()

```ts
get(): Promise<WordPressData>;
```

Collect WordPress.org plugin and theme metadata.

###### Returns

`Promise`\<[`WordPressData`](#wordpressdata)\>

Normalized WordPress.org data.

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

### setWordPressPreset()

```ts
function setWordPressPreset(data: WordPressPresetData): PresetDefinition<WordPressData>;
```

Create a reusable WordPress.org preset for `Collectium`.

Collects plugins and themes by slug and can discover plugins by author.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`WordPressPresetData`](#wordpresspresetdata) | WordPress.org options. |

#### Returns

`PresetDefinition`\<[`WordPressData`](#wordpressdata)\>

Preset definition.

***

### wordPressDataSchema()

```ts
function wordPressDataSchema(zod?: __module): ZodObject<{
  aggregates: ZodObject<{
     ranking: ZodArray<ZodObject<{
        activeInstalls: ZodNumber;
        downloads: ZodNumber;
        slug: ZodString;
        type: ZodEnum<{
           plugin: "plugin";
           theme: "theme";
        }>;
     }, $strip>>;
     totalActiveInstalls: ZodNumber;
     totalDownloads: ZodNumber;
     totalPlugins: ZodNumber;
     totalThemes: ZodNumber;
  }, $strip>;
  errors: ZodArray<ZodObject<{
     message: ZodString;
     source: ZodEnum<{
        author: "author";
        plugin: "plugin";
        theme: "theme";
     }>;
     target: ZodOptional<ZodString>;
  }, $strip>>;
  plugins: ZodRecord<ZodString, ZodObject<{
     activeInstalls: ZodOptional<ZodNumber>;
     added: ZodOptional<ZodString>;
     apiUrl: ZodString;
     author: ZodOptional<ZodString>;
     authorProfile: ZodOptional<ZodString>;
     banners: ZodOptional<ZodRecord<ZodString, ZodString>>;
     contributors: ZodOptional<ZodArray<ZodString>>;
     description: ZodOptional<ZodString>;
     downloads: ZodOptional<ZodNumber>;
     homepage: ZodOptional<ZodString>;
     icons: ZodOptional<ZodRecord<ZodString, ZodString>>;
     lastUpdated: ZodOptional<ZodString>;
     name: ZodOptional<ZodString>;
     numRatings: ZodOptional<ZodNumber>;
     previewUrl: ZodOptional<ZodString>;
     rating: ZodOptional<ZodNumber>;
     requires: ZodOptional<ZodString>;
     requiresPhp: ZodOptional<ZodString>;
     requiresPlugins: ZodOptional<ZodArray<ZodString>>;
     screenshotUrl: ZodOptional<ZodString>;
     sections: ZodOptional<ZodRecord<ZodString, ZodString>>;
     slug: ZodString;
     tags: ZodOptional<ZodArray<ZodString>>;
     tested: ZodOptional<ZodString>;
     type: ZodEnum<{
        plugin: "plugin";
        theme: "theme";
     }>;
     url: ZodString;
     version: ZodOptional<ZodString>;
     versionsCount: ZodOptional<ZodNumber>;
  }, $strip>>;
  themes: ZodRecord<ZodString, ZodObject<{
     activeInstalls: ZodOptional<ZodNumber>;
     added: ZodOptional<ZodString>;
     apiUrl: ZodString;
     author: ZodOptional<ZodString>;
     authorProfile: ZodOptional<ZodString>;
     banners: ZodOptional<ZodRecord<ZodString, ZodString>>;
     contributors: ZodOptional<ZodArray<ZodString>>;
     description: ZodOptional<ZodString>;
     downloads: ZodOptional<ZodNumber>;
     homepage: ZodOptional<ZodString>;
     icons: ZodOptional<ZodRecord<ZodString, ZodString>>;
     lastUpdated: ZodOptional<ZodString>;
     name: ZodOptional<ZodString>;
     numRatings: ZodOptional<ZodNumber>;
     previewUrl: ZodOptional<ZodString>;
     rating: ZodOptional<ZodNumber>;
     requires: ZodOptional<ZodString>;
     requiresPhp: ZodOptional<ZodString>;
     requiresPlugins: ZodOptional<ZodArray<ZodString>>;
     screenshotUrl: ZodOptional<ZodString>;
     sections: ZodOptional<ZodRecord<ZodString, ZodString>>;
     slug: ZodString;
     tags: ZodOptional<ZodArray<ZodString>>;
     tested: ZodOptional<ZodString>;
     type: ZodEnum<{
        plugin: "plugin";
        theme: "theme";
     }>;
     url: ZodString;
     version: ZodOptional<ZodString>;
     versionsCount: ZodOptional<ZodNumber>;
  }, $strip>>;
}, $strip>;
```

Zod schema for normalized WordPress.org plugin/theme data.

#### Parameters

| Parameter | Type | Default value | Description |
| ------ | ------ | ------ | ------ |
| `zod?` | `__module` | `z` | Zod instance. |

#### Returns

`ZodObject`\<\{
  `aggregates`: `ZodObject`\<\{
     `ranking`: `ZodArray`\<`ZodObject`\<\{
        `activeInstalls`: `ZodNumber`;
        `downloads`: `ZodNumber`;
        `slug`: `ZodString`;
        `type`: `ZodEnum`\<\{
           `plugin`: `"plugin"`;
           `theme`: `"theme"`;
        \}\>;
     \}, `$strip`\>\>;
     `totalActiveInstalls`: `ZodNumber`;
     `totalDownloads`: `ZodNumber`;
     `totalPlugins`: `ZodNumber`;
     `totalThemes`: `ZodNumber`;
  \}, `$strip`\>;
  `errors`: `ZodArray`\<`ZodObject`\<\{
     `message`: `ZodString`;
     `source`: `ZodEnum`\<\{
        `author`: `"author"`;
        `plugin`: `"plugin"`;
        `theme`: `"theme"`;
     \}\>;
     `target`: `ZodOptional`\<`ZodString`\>;
  \}, `$strip`\>\>;
  `plugins`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `activeInstalls`: `ZodOptional`\<`ZodNumber`\>;
     `added`: `ZodOptional`\<`ZodString`\>;
     `apiUrl`: `ZodString`;
     `author`: `ZodOptional`\<`ZodString`\>;
     `authorProfile`: `ZodOptional`\<`ZodString`\>;
     `banners`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `contributors`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `icons`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `lastUpdated`: `ZodOptional`\<`ZodString`\>;
     `name`: `ZodOptional`\<`ZodString`\>;
     `numRatings`: `ZodOptional`\<`ZodNumber`\>;
     `previewUrl`: `ZodOptional`\<`ZodString`\>;
     `rating`: `ZodOptional`\<`ZodNumber`\>;
     `requires`: `ZodOptional`\<`ZodString`\>;
     `requiresPhp`: `ZodOptional`\<`ZodString`\>;
     `requiresPlugins`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `screenshotUrl`: `ZodOptional`\<`ZodString`\>;
     `sections`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `slug`: `ZodString`;
     `tags`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `tested`: `ZodOptional`\<`ZodString`\>;
     `type`: `ZodEnum`\<\{
        `plugin`: `"plugin"`;
        `theme`: `"theme"`;
     \}\>;
     `url`: `ZodString`;
     `version`: `ZodOptional`\<`ZodString`\>;
     `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
  \}, `$strip`\>\>;
  `themes`: `ZodRecord`\<`ZodString`, `ZodObject`\<\{
     `activeInstalls`: `ZodOptional`\<`ZodNumber`\>;
     `added`: `ZodOptional`\<`ZodString`\>;
     `apiUrl`: `ZodString`;
     `author`: `ZodOptional`\<`ZodString`\>;
     `authorProfile`: `ZodOptional`\<`ZodString`\>;
     `banners`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `contributors`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `description`: `ZodOptional`\<`ZodString`\>;
     `downloads`: `ZodOptional`\<`ZodNumber`\>;
     `homepage`: `ZodOptional`\<`ZodString`\>;
     `icons`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `lastUpdated`: `ZodOptional`\<`ZodString`\>;
     `name`: `ZodOptional`\<`ZodString`\>;
     `numRatings`: `ZodOptional`\<`ZodNumber`\>;
     `previewUrl`: `ZodOptional`\<`ZodString`\>;
     `rating`: `ZodOptional`\<`ZodNumber`\>;
     `requires`: `ZodOptional`\<`ZodString`\>;
     `requiresPhp`: `ZodOptional`\<`ZodString`\>;
     `requiresPlugins`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `screenshotUrl`: `ZodOptional`\<`ZodString`\>;
     `sections`: `ZodOptional`\<`ZodRecord`\<`ZodString`, `ZodString`\>\>;
     `slug`: `ZodString`;
     `tags`: `ZodOptional`\<`ZodArray`\<`ZodString`\>\>;
     `tested`: `ZodOptional`\<`ZodString`\>;
     `type`: `ZodEnum`\<\{
        `plugin`: `"plugin"`;
        `theme`: `"theme"`;
     \}\>;
     `url`: `ZodString`;
     `version`: `ZodOptional`\<`ZodString`\>;
     `versionsCount`: `ZodOptional`\<`ZodNumber`\>;
  \}, `$strip`\>\>;
\}, `$strip`\>

Zod schema.

## Type Aliases

### WordPressCollectorOptions

```ts
type WordPressCollectorOptions = {
  config?: CollectiumConfig;
  fetchImpl?: typeof fetch;
};
```

#### Properties

##### config?

```ts
config?: CollectiumConfig;
```

##### fetchImpl?

```ts
fetchImpl?: typeof fetch;
```

***

### WordPressData

```ts
type WordPressData = {
  aggregates: {
     ranking: {
        activeInstalls: number;
        downloads: number;
        slug: string;
        type: WordPressItemType;
     }[];
     totalActiveInstalls: number;
     totalDownloads: number;
     totalPlugins: number;
     totalThemes: number;
  };
  errors: WordPressError[];
  plugins: Record<string, WordPressItem>;
  themes: Record<string, WordPressItem>;
};
```

#### Properties

##### aggregates

```ts
aggregates: {
  ranking: {
     activeInstalls: number;
     downloads: number;
     slug: string;
     type: WordPressItemType;
  }[];
  totalActiveInstalls: number;
  totalDownloads: number;
  totalPlugins: number;
  totalThemes: number;
};
```

###### ranking

```ts
ranking: {
  activeInstalls: number;
  downloads: number;
  slug: string;
  type: WordPressItemType;
}[];
```

###### totalActiveInstalls

```ts
totalActiveInstalls: number;
```

###### totalDownloads

```ts
totalDownloads: number;
```

###### totalPlugins

```ts
totalPlugins: number;
```

###### totalThemes

```ts
totalThemes: number;
```

##### errors

```ts
errors: WordPressError[];
```

##### plugins

```ts
plugins: Record<string, WordPressItem>;
```

##### themes

```ts
themes: Record<string, WordPressItem>;
```

***

### WordPressError

```ts
type WordPressError = {
  message: string;
  source: WordPressErrorSource;
  target?: string;
};
```

#### Properties

##### message

```ts
message: string;
```

##### source

```ts
source: WordPressErrorSource;
```

##### target?

```ts
target?: string;
```

***

### WordPressErrorSource

```ts
type WordPressErrorSource = "plugin" | "theme" | "author";
```

***

### WordPressItem

```ts
type WordPressItem = {
  activeInstalls?: number;
  added?: string;
  apiUrl: string;
  author?: string;
  authorProfile?: string;
  banners?: Record<string, string>;
  contributors?: string[];
  description?: string;
  downloads?: number;
  homepage?: string;
  icons?: Record<string, string>;
  lastUpdated?: string;
  name?: string;
  numRatings?: number;
  previewUrl?: string;
  rating?: number;
  requires?: string;
  requiresPhp?: string;
  requiresPlugins?: string[];
  screenshotUrl?: string;
  sections?: Record<string, string>;
  slug: string;
  tags?: string[];
  tested?: string;
  type: WordPressItemType;
  url: string;
  version?: string;
  versionsCount?: number;
};
```

#### Properties

##### activeInstalls?

```ts
activeInstalls?: number;
```

##### added?

```ts
added?: string;
```

##### apiUrl

```ts
apiUrl: string;
```

##### author?

```ts
author?: string;
```

##### authorProfile?

```ts
authorProfile?: string;
```

##### banners?

```ts
banners?: Record<string, string>;
```

##### contributors?

```ts
contributors?: string[];
```

##### description?

```ts
description?: string;
```

##### downloads?

```ts
downloads?: number;
```

##### homepage?

```ts
homepage?: string;
```

##### icons?

```ts
icons?: Record<string, string>;
```

##### lastUpdated?

```ts
lastUpdated?: string;
```

##### name?

```ts
name?: string;
```

##### numRatings?

```ts
numRatings?: number;
```

##### previewUrl?

```ts
previewUrl?: string;
```

##### rating?

```ts
rating?: number;
```

##### requires?

```ts
requires?: string;
```

##### requiresPhp?

```ts
requiresPhp?: string;
```

##### requiresPlugins?

```ts
requiresPlugins?: string[];
```

##### screenshotUrl?

```ts
screenshotUrl?: string;
```

##### sections?

```ts
sections?: Record<string, string>;
```

##### slug

```ts
slug: string;
```

##### tags?

```ts
tags?: string[];
```

##### tested?

```ts
tested?: string;
```

##### type

```ts
type: WordPressItemType;
```

##### url

```ts
url: string;
```

##### version?

```ts
version?: string;
```

##### versionsCount?

```ts
versionsCount?: number;
```

***

### WordPressItemType

```ts
type WordPressItemType = "plugin" | "theme";
```

***

### WordPressPresetData

```ts
type WordPressPresetData = {
  authors?: string[];
  concurrency?: number;
  includeSections?: boolean;
  maxPages?: number;
  plugins?: string[];
  themes?: string[];
};
```

#### Properties

##### authors?

```ts
authors?: string[];
```

Discover plugins by WordPress.org author username.

##### concurrency?

```ts
concurrency?: number;
```

Maximum concurrent item requests.

###### Default

```ts
4
```

##### includeSections?

```ts
includeSections?: boolean;
```

Include long HTML sections (description, installation, changelog, FAQ...).

###### Default

```ts
false
```

##### maxPages?

```ts
maxPages?: number;
```

Maximum listing pages fetched per author.

###### Default

```ts
4
```

##### plugins?

```ts
plugins?: string[];
```

Plugin slugs from WordPress.org.

##### themes?

```ts
themes?: string[];
```

Theme slugs from WordPress.org.

## References

### default

Renames and re-exports [setWordPressPreset](#setwordpresspreset)

## Variables

### WORDPRESS\_PLUGINS\_API\_URL

```ts
const WORDPRESS_PLUGINS_API_URL: "https://api.wordpress.org/plugins/info/1.2/" = 'https://api.wordpress.org/plugins/info/1.2/';
```

***

### WORDPRESS\_THEMES\_API\_URL

```ts
const WORDPRESS_THEMES_API_URL: "https://api.wordpress.org/themes/info/1.2/" = 'https://api.wordpress.org/themes/info/1.2/';
```
