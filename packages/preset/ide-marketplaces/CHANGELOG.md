# @collectium/preset-ide-marketplaces

## 1.4.0

## 1.3.1

## 1.3.0

### Minor Changes

- Add `@collectium/preset-ide-marketplaces`, a multi-marketplace preset for IDE extension metadata and popularity signals. It supports VS Code Marketplace (public gallery `extensionquery` endpoint, best-effort), Open VSX (documented REST API) and JetBrains Marketplace (public plugin, updates and rating APIs). Results keep `installs` separate from `downloads` with `downloadsKind`, provenance (`sourceUrl`, `fetchedAt`), optional release-history series, bounded concurrency, caching, per-target errors and replaceable adapters per marketplace.
