# Ide-marketplaces - Collectium Preset

[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logoColor=white&logo=twitter)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logoColor=white&logo=instagram)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logoColor=white&logo=medium)](https://medium.com/@pigeonposse)

[![BANNER](https://github.com/pigeonposse/collectium/blob/main/docs/public/banner.png?raw=true)](https://collectium.pigeonposse.com/guide/lib)

[![License](https://img.shields.io/github/license/pigeonposse/collectium?style=for-the-badge&color=green&logoColor=white)](/LICENSE)
[![Version](https://img.shields.io/npm/v/collectium?style=for-the-badge&color=blue&label=Version)](https://www.npmjs.com/package/collectium)
[![NPM package minimized gzipped size](https://img.shields.io/bundlejs/size/@collectium/preset-ide-marketplaces?style=for-the-badge&color=orange&label=Minimized+size&logoColor=white)](https://www.npmjs.com/package/@collectium/preset-ide-marketplaces)
[![NPM Unpacked Size](https://img.shields.io/npm/unpacked-size/@collectium/preset-ide-marketplaces/1.3.0?style=for-the-badge&color=orange&logoColor=white)](https://www.npmjs.com/package/@collectium/preset-ide-marketplaces)

IDE marketplace extensions Preset for Collectium

## Table of contents

- [🔑 Installation](#-installation)
- [Packages](#packages)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Documentation](#documentation)
- [Security](#security)
- [➕ More](#-more)
- [👨‍💻 Development](#-development)
- [❤️ Donate](#-donate)
- [📜 License](#-license)
- [✨ About us](#-about-us)




## 🔑 Installation

```bash 
npm install @collectium/preset-ide-marketplaces
# or
pnpm install @collectium/preset-ide-marketplaces
# or
yarn add @collectium/preset-ide-marketplaces
# or
bun add @collectium/preset-ide-marketplaces
# or
deno add @collectium/preset-ide-marketplaces
```

Collect information from GitHub and other URLs in a completely customized way.

## Packages

- [`@collectium/core`](https://collectium.pigeonposse.com/guide/core)
- [`@collectium/api`](https://collectium.pigeonposse.com/guide/api)
- [`@collectium/builder`](https://collectium.pigeonposse.com/guide/builder)
- [`@collectium/check`](https://collectium.pigeonposse.com/guide/check)
- [`@collectium/cli`](https://collectium.pigeonposse.com/guide/cli)
- [`collectium`](https://collectium.pigeonposse.com/guide/lib)
- [`@collectium/mcp`](https://collectium.pigeonposse.com/guide/mcp)
- [`@collectium/preset-github`](https://collectium.pigeonposse.com/guide/preset/github)
- [`@collectium/preset-gitea`](https://collectium.pigeonposse.com/guide/preset/gitea)
- [`@collectium/preset-npm`](https://collectium.pigeonposse.com/guide/preset/npm)
- [`@collectium/preset-dockerhub`](https://collectium.pigeonposse.com/guide/preset/dockerhub)
- [`@collectium/preset-packagist`](https://collectium.pigeonposse.com/guide/preset/packagist)
- [`@collectium/preset-pypi`](https://collectium.pigeonposse.com/guide/preset/pypi)
- [`@collectium/preset-crates`](https://collectium.pigeonposse.com/guide/preset/crates)
- [`@collectium/preset-wordpress`](https://collectium.pigeonposse.com/guide/preset/wordpress)
- [`@collectium/preset-browser-stores`](https://collectium.pigeonposse.com/guide/preset/browser-stores)
- [`@collectium/preset-ide-marketplaces`](https://collectium.pigeonposse.com/guide/preset/ide-marketplaces)

## Requirements

- Node.js `>=20` (SQLite adapter requires Node `22+`).
- pnpm `>=10`.

## Quick start

```bash
pnpm add collectium @collectium/preset-github
```

```ts
import { Collectium } from '@collectium/core'
import setGithubPreset from '@collectium/preset-github'

const collectium = new Collectium({
	preset: {
		github: setGithubPreset({
			user: 'pigeonposse',
			branch: 'main',
			userType: 'org',
			token: process.env.GITHUB_TOKEN,
		}),
	},
	config: {
		skipError: true,
		skipWarn: true,
	},
})

console.dir(await collectium.get(), { depth: Infinity })
```

Run it from the CLI:

```bash
pnpm collectium --config ./collectium.config.ts run --output ./data.json
```

## Documentation

Full guides, API reference and examples are available at [collectium.pigeonposse.com](https://collectium.pigeonposse.com/guide).

- [Presets guide](https://collectium.pigeonposse.com/guide/presets)
- [Migration guide](https://collectium.pigeonposse.com/guide/migration)
- [Examples & recipes](https://collectium.pigeonposse.com/guide/examples)
- [Development with Dovenv](https://collectium.pigeonposse.com/guide/development)
- [Security and dependencies](https://collectium.pigeonposse.com/guide/security)
- [Contributing](https://collectium.pigeonposse.com/guide/contributing)

## Security

Report vulnerabilities privately following [SECURITY.md](https://github.com/pigeonposse/collectium/blob/main/SECURITY.md). Dependencies are locked, patched through `pnpm audit --fix` overrides and monitored by Dependabot.

## ➕ More

- 🌞 [Core](https://collectium.pigeonposse.com/guide/core)
- 📖 [Api](https://collectium.pigeonposse.com/guide/api)
- [Builder](https://collectium.pigeonposse.com/guide/builder)
- [Check](https://collectium.pigeonposse.com/guide/check)
- [Mcp](https://collectium.pigeonposse.com/guide/mcp)
- 🔢 [Cli](https://collectium.pigeonposse.com/guide/cli)
- [Lib](https://collectium.pigeonposse.com/guide/lib)
- 💾 [Preset](https://collectium.pigeonposse.com/guide/preset)
  - [Browser-stores](https://collectium.pigeonposse.com/guide/preset/browser-stores)
  - [Crates](https://collectium.pigeonposse.com/guide/preset/crates)
  - [Gitea](https://collectium.pigeonposse.com/guide/preset/gitea)
  - [Github](https://collectium.pigeonposse.com/guide/preset/github)
  - [Npm](https://collectium.pigeonposse.com/guide/preset/npm)
  - [Packagist](https://collectium.pigeonposse.com/guide/preset/packagist)
  - [Dockerhub](https://collectium.pigeonposse.com/guide/preset/dockerhub)
  - [Ide-marketplaces](https://collectium.pigeonposse.com/guide/preset/ide-marketplaces)
  - [Pypi](https://collectium.pigeonposse.com/guide/preset/pypi)
  - [Wordpress](https://collectium.pigeonposse.com/guide/preset/wordpress)


---

## 👨‍💻 Development

__Collectium__ is an open-source project and its development is open to anyone who wants to participate.

[![Issues](https://img.shields.io/badge/Issues-grey?style=for-the-badge)](https://github.com/pigeonposse/collectium/issues)
[![Pull requests](https://img.shields.io/badge/Pulls-grey?style=for-the-badge)](https://github.com/pigeonposse/collectium/pulls)
[![Read more](https://img.shields.io/badge/Read%20more-grey?style=for-the-badge)](https://collectium.pigeonposse.com/)

## ❤️ Donate

Help us to develop more interesting things.

[![Donate](https://img.shields.io/badge/Donate-grey?style=for-the-badge)](https://pigeonposse.com/?popup=donate)

## 📜 License

This software is licensed with __[MIT](https://github.com/pigeonposse/collectium/blob/main/LICENSE)__.

[![Read more](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](https://github.com/pigeonposse/collectium/blob/main/LICENSE)

## ✨ About us

*PigeonPosse* is a __code development collective__ focused on creating practical and interesting tools that help developers and users enjoy a more agile and comfortable experience. Our projects cover various programming sectors and we do not have a thematic limitation in terms of projects.

[![More](https://img.shields.io/badge/Read-more-grey?style=for-the-badge)](https://github.com/pigeonposse)


## Contributors

|   | Name | Role |
| ----- | ---- | ---- |
| ![Angelo](https://github.com/angelespejo.png?size=72) | [Angelo](https://github.com/angelespejo) | 👑 Author |
| ![PigeonPosse](https://github.com/pigeonposse.png?size=72) | [PigeonPosse](https://github.com/pigeonposse) | 🏢 Organization |

---

[![About Us](https://img.shields.io/badge/About%20Us-grey?style=for-the-badge&logoColor=white)](https://pigeonposse.com?popup=about)
[![Donate](https://img.shields.io/badge/Donate-pink?style=for-the-badge&logoColor=white)](https://pigeonposse.com/?popup=donate)
[![Twitter](https://img.shields.io/badge/Twitter-black?style=for-the-badge&logoColor=white&logo=twitter)](https://twitter.com/pigeonposse_)
[![Instagram](https://img.shields.io/badge/Instagram-black?style=for-the-badge&logoColor=white&logo=instagram)](https://www.instagram.com/pigeon.posse/)
[![Medium](https://img.shields.io/badge/Medium-black?style=for-the-badge&logoColor=white&logo=medium)](https://medium.com/@pigeonposse)

<!--

██████╗ ██╗ ██████╗ ███████╗ ██████╗ ███╗   ██╗██████╗  ██████╗ ███████╗███████╗███████╗
██╔══██╗██║██╔════╝ ██╔════╝██╔═══██╗████╗  ██║██╔══██╗██╔═══██╗██╔════╝██╔════╝██╔════╝
██████╔╝██║██║  ███╗█████╗  ██║   ██║██╔██╗ ██║██████╔╝██║   ██║███████╗███████╗█████╗  
██╔═══╝ ██║██║   ██║██╔══╝  ██║   ██║██║╚██╗██║██╔═══╝ ██║   ██║╚════██║╚════██║██╔══╝  
██║     ██║╚██████╔╝███████╗╚██████╔╝██║ ╚████║██║     ╚██████╔╝███████║███████║███████╗
╚═╝     ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝      ╚═════╝ ╚══════╝╚══════╝╚══════╝
█████╗█████╗█████╗█████╗█████╗█████╗█████╗█████╗█████╗                                  
╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝╚════╝                                  
 ██████╗ ██████╗ ██╗     ██╗     ███████╗ ██████╗████████╗██╗██╗   ██╗███╗   ███╗       
██╔════╝██╔═══██╗██║     ██║     ██╔════╝██╔════╝╚══██╔══╝██║██║   ██║████╗ ████║       
██║     ██║   ██║██║     ██║     █████╗  ██║        ██║   ██║██║   ██║██╔████╔██║       
██║     ██║   ██║██║     ██║     ██╔══╝  ██║        ██║   ██║██║   ██║██║╚██╔╝██║       
╚██████╗╚██████╔╝███████╗███████╗███████╗╚██████╗   ██║   ██║╚██████╔╝██║ ╚═╝ ██║       
 ╚═════╝ ╚═════╝ ╚══════╝╚══════╝╚══════╝ ╚═════╝   ╚═╝   ╚═╝ ╚═════╝ ╚═╝     ╚═╝       

- Author: [Angelo](https://github.com/angelespejo)



-->

