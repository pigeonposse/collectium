---
'@collectium/core': major
'@collectium/api': major
'@collectium/builder': major
'@collectium/check': major
'@collectium/cli': major
'collectium': major
'@collectium/preset-github': major
'@collectium/preset-npm': major
'@collectium/preset-dockerhub': major
'@collectium/preset-packagist': major
'@collectium/preset-pypi': major
'@collectium/preset-crates': major
'@collectium/preset-wordpress': major
---

Breaking 1.0 architecture: `@collectium/core` is now provider-agnostic and presets are registered under `preset` (`new Collectium({ preset: { github: setGithubPreset(...) } })`). GitHub moved from core into `@collectium/preset-github` with native fetch (Octokit and matcher removed), new repository discovery/filter/branch/optional-request features and strict/loose config modes. Added `@collectium/preset-dockerhub`, `@collectium/preset-packagist`, `@collectium/preset-pypi`, `@collectium/preset-crates` and `@collectium/preset-wordpress`. API routes are now `/all`, `/preset/:id` and `/custom`; check and builder consume generic preset content schemas.
