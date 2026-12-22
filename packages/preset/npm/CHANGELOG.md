# @collectium/preset-npm

## 0.3.13

### Patch Changes

- Ensure preset packages are built during the workspace build so published tarballs include their `dist` output.

- Updated dependencies []:
    - @collectium/core@0.3.13

## 0.3.12

### Patch Changes

- [`fcb258d`](https://github.com/pigeonposse/collectium/commit/fcb258dcb04b6b8c73686747e977454e1590e287) Thanks [@angelespejo](https://github.com/angelespejo)! - Add `@collectium/preset-npm` to collect NPM package metadata, download statistics, daily series, accumulated totals and aggregates by maintainer, scope and ranking. Custom collectors now accept an async `get` callback that receives the resolved Collectium configuration.

- Updated dependencies [[`fcb258d`](https://github.com/pigeonposse/collectium/commit/fcb258dcb04b6b8c73686747e977454e1590e287)]:
    - @collectium/core@0.3.12
