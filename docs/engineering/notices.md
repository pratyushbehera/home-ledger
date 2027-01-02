# Dependency and attribution notes

Original HomeLedger source and documentation are available under the [MIT license](../../LICENSE). The release distributes source and a synthetic walkthrough. It excludes installed libraries, build caches and runtime binaries. Upstream licenses apply to their respective components. Use [package-lock.json](../../package-lock.json) for the exact dependency tree and [package.json](../../package.json) for direct dependencies.

| Component | Role | Recorded package license |
|---|---|---|
| Next.js, React, React DOM, server-only | Application and rendering | MIT |
| Supabase JS and SSR, Zod | Data access, session and validation | MIT |
| Lucide React | Interface icons | ISC |
| @neslinesli93/qpdf-wasm | PDF processing wrapper | ISC |
| Sharp | Image processing | Apache-2.0 |
| Platform-specific libvips packages | Native image processing | Includes LGPL-3.0-or-later |
| caniuse-lite | Browser compatibility data from Can I use | CC-BY-4.0 |

This inventory summarizes lockfile metadata. Before distributing a binary or bundled build, inventory the actual target platform, collect upstream copyright and license files, verify bundled qpdf and libvips components separately and include applicable notices and source information. Keep the original [Can I use data attribution](https://github.com/browserslist/caniuse-lite) with any redistributed data. Review changed dependencies at each release. See [review limitations](../codex-evidence/05-review.md#dependencies-and-delivery).
