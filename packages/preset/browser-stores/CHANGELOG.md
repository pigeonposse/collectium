# @collectium/preset-browser-stores

## 1.4.0

## 1.3.1

## 1.3.0

## 1.2.0

### Minor Changes

- Add `@collectium/preset-browser-stores`, a multi-store preset for browser extension metadata and popularity signals. It includes official API adapters for Firefox AMO (metadata, average daily users, weekly downloads, ratings, permissions and optional public release history) and Safari/App Store (metadata, ratings, price), plus best-effort HTML adapters for Chrome Web Store, Microsoft Edge Add-ons and Opera Add-ons. Results keep `users` and `downloads` separate with `downloadsKind`, provenance (`sourceUrl`, `fetchedAt`), bounded concurrency, caching, per-target errors and replaceable adapters per store.
