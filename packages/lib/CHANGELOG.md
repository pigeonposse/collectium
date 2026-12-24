# collectium

## 1.4.0

### Patch Changes

- Updated dependencies []:
    - @collectium/cli@1.4.0
    - @collectium/check@1.4.0
    - @collectium/core@1.4.0

## 1.3.1

### Patch Changes

- Updated dependencies []:
    - @collectium/cli@1.3.1
    - @collectium/check@1.3.1
    - @collectium/core@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
    - @collectium/check@1.3.0
    - @collectium/cli@1.3.0
    - @collectium/core@1.3.0

## 1.2.0

### Patch Changes

- Updated dependencies []:
    - @collectium/check@1.2.0
    - @collectium/cli@1.2.0
    - @collectium/core@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
    - @collectium/core@1.1.0
    - @collectium/check@1.1.0
    - @collectium/cli@1.1.0

## 1.0.0

### Major Changes

- [`815ab01`](https://github.com/pigeonposse/collectium/commit/815ab0167668b3e46424dcd4b60e61c33f8886a8) Thanks [@angelespejo](https://github.com/angelespejo)! - Breaking 1.0 architecture: `@collectium/core` is now provider-agnostic and presets are registered under `preset` (`new Collectium({ preset: { github: setGithubPreset(...) } })`). GitHub moved from core into `@collectium/preset-github` with native fetch (Octokit and matcher removed), new repository discovery/filter/branch/optional-request features and strict/loose config modes. Added `@collectium/preset-dockerhub`, `@collectium/preset-packagist`, `@collectium/preset-pypi`, `@collectium/preset-crates` and `@collectium/preset-wordpress`. API routes are now `/all`, `/preset/:id` and `/custom`; check and builder consume generic preset content schemas.

### Patch Changes

- Updated dependencies [[`815ab01`](https://github.com/pigeonposse/collectium/commit/815ab0167668b3e46424dcd4b60e61c33f8886a8)]:
    - @collectium/core@1.0.0
    - @collectium/check@1.0.0
    - @collectium/cli@1.0.0

## 0.3.13

### Patch Changes

- Updated dependencies []:
    - @collectium/check@0.3.13
    - @collectium/cli@0.3.13
    - @collectium/core@0.3.13

## 0.3.12

### Patch Changes

- Updated dependencies [[`fcb258d`](https://github.com/pigeonposse/collectium/commit/fcb258dcb04b6b8c73686747e977454e1590e287)]:
    - @collectium/core@0.3.12
    - @collectium/check@0.3.12
    - @collectium/cli@0.3.12

## 0.3.11

### Patch Changes

- Update dependencies with security overrides, add Dependabot and automated security workflows, expand Dovenv-generated documentation, migrate from ESLint to oxlint + Prettier, and improve development performance.

- Updated dependencies []:
    - @collectium/check@0.3.11
    - @collectium/cli@0.3.11
    - @collectium/core@0.3.11

## 0.3.10

### Patch Changes

- up deps, add updater, lint conde

- Updated dependencies []:
    - @collectium/check@0.3.10
    - @collectium/core@0.3.10
    - @collectium/cli@0.3.10

## 0.3.9

### Patch Changes

- up deps

- Updated dependencies []:
    - @collectium/check@0.3.9
    - @collectium/core@0.3.9
    - @collectium/cli@0.3.9

## 0.3.8

### Patch Changes

- up deps

- Updated dependencies []:
    - @collectium/check@0.3.8
    - @collectium/core@0.3.8
    - @collectium/cli@0.3.8

## 0.3.7

### Patch Changes

- add feats in github preset, fix [repo license url] in core

- Updated dependencies []:
    - @collectium/core@0.3.7
    - @collectium/check@0.3.7
    - @collectium/cli@0.3.7

## 0.3.6

### Patch Changes

- up logo and banner

- Updated dependencies []:
    - @collectium/check@0.3.6
    - @collectium/cli@0.3.6
    - @collectium/core@0.3.6

## 0.3.5

### Patch Changes

- Add support for not display config default in repos

- Updated dependencies []:
    - @collectium/check@0.3.5
    - @collectium/cli@0.3.5
    - @collectium/core@0.3.5

## 0.3.4

### Patch Changes

- prevent taking user repos when it is an org

- Updated dependencies []:
    - @collectium/core@0.3.4
    - @collectium/check@0.3.4
    - @collectium/cli@0.3.4

## 0.3.3

### Patch Changes

- Add support for private repos

- Updated dependencies []:
    - @collectium/core@0.3.3
    - @collectium/check@0.3.3
    - @collectium/cli@0.3.3

## 0.3.2

### Patch Changes

- up preset

- Updated dependencies []:
    - @collectium/check@0.3.2
    - @collectium/cli@0.3.2
    - @collectium/core@0.3.2

## 0.3.1

### Patch Changes

- Add support for get max 100 repos

- Updated dependencies []:
    - @collectium/core@0.3.1
    - @collectium/check@0.3.1
    - @collectium/cli@0.3.1

## 0.3.0

### Minor Changes

- Change content response type, add url to content response, fix some issues

### Patch Changes

- Updated dependencies []:
    - @collectium/check@1.0.0
    - @collectium/core@1.0.0
    - @collectium/cli@1.0.0

## 0.2.3

### Patch Changes

- add builder package

- Updated dependencies []:
    - @collectium/check@0.2.3
    - @collectium/core@0.2.3
    - @collectium/cli@0.2.3

## 0.2.2

### Patch Changes

- add api feats

- Updated dependencies []:
    - @collectium/check@0.2.2
    - @collectium/core@0.2.2
    - @collectium/cli@0.2.2

## 0.2.1

### Patch Changes

- Add check feats

- Updated dependencies []:
    - @collectium/check@0.2.1
    - @collectium/cli@0.2.1
    - @collectium/core@0.2.1

## 0.2.0

### Minor Changes

- Add cli and check package

### Patch Changes

- Updated dependencies []:
    - @collectium/core@0.2.0
    - @collectium/check@0.2.0
    - @collectium/cli@1.0.0

## 0.1.3

### Patch Changes

- up github user

- Updated dependencies []:
    - @collectium/core@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies []:
    - @collectium/core@0.1.2
