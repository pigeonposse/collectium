# @collectium/check

## 1.4.0

## 1.3.1

## 1.3.0

## 1.2.0

## 1.1.0

## 1.0.0

### Major Changes

- [`815ab01`](https://github.com/pigeonposse/collectium/commit/815ab0167668b3e46424dcd4b60e61c33f8886a8) Thanks [@angelespejo](https://github.com/angelespejo)! - Breaking 1.0 architecture: `@collectium/core` is now provider-agnostic and presets are registered under `preset` (`new Collectium({ preset: { github: setGithubPreset(...) } })`). GitHub moved from core into `@collectium/preset-github` with native fetch (Octokit and matcher removed), new repository discovery/filter/branch/optional-request features and strict/loose config modes. Added `@collectium/preset-dockerhub`, `@collectium/preset-packagist`, `@collectium/preset-pypi`, `@collectium/preset-crates` and `@collectium/preset-wordpress`. API routes are now `/all`, `/preset/:id` and `/custom`; check and builder consume generic preset content schemas.

## 0.3.13

## 0.3.12

## 0.3.11

### Patch Changes

- Update dependencies with security overrides, add Dependabot and automated security workflows, expand Dovenv-generated documentation, migrate from ESLint to oxlint + Prettier, and improve development performance.

## 0.3.10

### Patch Changes

- up deps, add updater, lint conde

## 0.3.9

### Patch Changes

- up deps

## 0.3.8

### Patch Changes

- up deps

## 0.3.7

### Patch Changes

- add feats in github preset, fix [repo license url] in core

## 0.3.6

### Patch Changes

- up logo and banner

## 0.3.5

### Patch Changes

- Add support for not display config default in repos

## 0.3.4

### Patch Changes

- prevent taking user repos when it is an org

## 0.3.3

### Patch Changes

- Add support for private repos

## 0.3.2

### Patch Changes

- up preset

## 0.3.1

### Patch Changes

- Add support for get max 100 repos

## 0.3.0

### Minor Changes

- Change content response type, add url to content response, fix some issues

## 0.2.3

### Patch Changes

- add builder package

## 0.2.2

### Patch Changes

- add api feats

## 0.2.1

### Patch Changes

- Add check feats

## 0.2.0

### Minor Changes

- Add cli and check package
