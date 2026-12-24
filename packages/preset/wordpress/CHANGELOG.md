# @collectium/preset-wordpress

## 1.4.0

## 1.3.1

## 1.3.0

## 1.2.0

## 1.1.0

## 1.0.0

### Major Changes

- [`815ab01`](https://github.com/pigeonposse/collectium/commit/815ab0167668b3e46424dcd4b60e61c33f8886a8) Thanks [@angelespejo](https://github.com/angelespejo)! - Breaking 1.0 architecture: `@collectium/core` is now provider-agnostic and presets are registered under `preset` (`new Collectium({ preset: { github: setGithubPreset(...) } })`). GitHub moved from core into `@collectium/preset-github` with native fetch (Octokit and matcher removed), new repository discovery/filter/branch/optional-request features and strict/loose config modes. Added `@collectium/preset-dockerhub`, `@collectium/preset-packagist`, `@collectium/preset-pypi`, `@collectium/preset-crates` and `@collectium/preset-wordpress`. API routes are now `/all`, `/preset/:id` and `/custom`; check and builder consume generic preset content schemas.

### Patch Changes

- Updated dependencies [[`815ab01`](https://github.com/pigeonposse/collectium/commit/815ab0167668b3e46424dcd4b60e61c33f8886a8)]:
    - @collectium/core@1.0.0
