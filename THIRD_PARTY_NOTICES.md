# Third-party notices — GTM Frontend

GTM Frontend is distributed under the [MIT License](LICENSE). It depends on
third-party software, which is distributed under its own license. This file
lists the production dependencies (`pnpm licenses list --prod`) together with
other third-party assets that ship in the build. Development tooling such as
ESLint, Vitest, Playwright and TypeScript is excluded.

- Generated: 2026-12-21 from `pnpm-lock.yaml` with Next.js 16.5 and React 19.3 (`GTM-OSS-001`).
- Packages: 70. Licenses are listed as the package metadata declares them.
  Each package ships its license text in `node_modules/<package>/`.
- Platform-specific binaries vary by OS. This list was taken on Windows x64
  (for example `@img/sharp-win32-x64`); the Linux/Alpine image uses the
  equivalent `linuxmusl` packages under the same licenses.
- This inventory is informational and is not legal advice.

## License families

| Family | Notes for GTM |
|---|---|
| MIT | Next.js, React, TanStack Query, React Hook Form, Zod, date-fns, Tailwind Merge, clsx and the Babel/SWC runtime. Permissive. |
| ISC | `lucide-react` icons, `semver`, `picocolors`, `lru-cache`. Permissive. |
| Apache-2.0 | `sharp`, `@swc/helpers`, `class-variance-authority`, `detect-libc`, `baseline-browser-mapping`. Permissive. Keep upstream `NOTICE` files when redistributing. |
| BSD-3-Clause | `source-map-js`. Permissive. |
| CC-BY-4.0 | `caniuse-lite` (browser support data used at build time). Attribution: data from caniuse.com by Alexis Deveria. |
| Apache-2.0 **and** LGPL-3.0-or-later | `@img/sharp-*` prebuilt binaries bundle **libvips**, which is LGPL-3.0-or-later and dynamically linked. The LGPL permits this combination. Anyone who redistributes the built image must keep the libvips license and notices and allow the library to be replaced. The libvips source is available at <https://github.com/libvips/libvips>. |

## Other bundled assets

| Asset | License | Notes |
|---|---|---|
| Geist and Geist Mono fonts (`next/font/google`) | SIL Open Font License 1.1 | Downloaded at build time and self-hosted in `.next/static/media`. © Vercel. <https://github.com/vercel/geist-font> |
| Spain and United States flags in `src/shared/brand/flags` (`flag-icons` 7.9.0) | MIT | © 2013 Panayiotis Lipiridis. Unmodified; license text in the same folder. <https://github.com/lipis/flag-icons> |
| Lucide icons (via `lucide-react`) | ISC | © Lucide Contributors. |
| Illustrations in `src/shared/brand/sketches.tsx` and `src/features/landing/components/repo-sketches.tsx` | MIT (this project) | Inline SVG drawn for GTM. |

No dependency in this list is incompatible with distributing GTM's source code
under MIT.

## Container image

The `Dockerfile` builds and runs on `node:24-alpine` (Node.js under MIT plus the
licenses of the Alpine packages). GTM does not publish container images at the
moment. Anyone who distributes an image is responsible for the notices of its
base layers and of the libvips binary described above.

## Regenerating this list

```powershell
pnpm licenses list --prod
pnpm licenses list --prod --json > third-party.json
```

Update this file when dependencies change in a way that adds a new license
family or new bundled assets. Dependabot version bumps within the same family
do not require it.

## Packages

| Component | Version | Declared license |
|---|---|---|
| [@babel/code-frame](https://babel.dev/docs/en/next/babel-code-frame) | 7.29.20 | MIT |
| [@babel/compat-data](https://github.com/babel/babel#readme) | 7.29.17 | MIT |
| [@babel/core](https://babel.dev/docs/en/next/babel-core) | 7.29.20 | MIT |
| [@babel/generator](https://babel.dev/docs/en/next/babel-generator) | 7.29.20 | MIT |
| [@babel/helper-compilation-targets](https://github.com/babel/babel#readme) | 7.29.17 | MIT |
| [@babel/helper-globals](https://github.com/babel/babel#readme) | 7.29.17 | MIT |
| [@babel/helper-module-imports](https://babel.dev/docs/en/next/babel-helper-module-imports) | 7.29.17 | MIT |
| [@babel/helper-module-transforms](https://babel.dev/docs/en/next/babel-helper-module-transforms) | 7.29.20 | MIT |
| [@babel/helper-string-parser](https://babel.dev/docs/en/next/babel-helper-string-parser) | 7.29.20 | MIT |
| [@babel/helper-validator-identifier](https://github.com/babel/babel#readme) | 7.29.20 | MIT |
| [@babel/helper-validator-option](https://github.com/babel/babel#readme) | 7.29.17 | MIT |
| [@babel/helpers](https://babel.dev/docs/en/next/babel-helpers) | 7.29.20 | MIT |
| [@babel/parser](https://babel.dev/docs/en/next/babel-parser) | 7.29.20 | MIT |
| [@babel/template](https://babel.dev/docs/en/next/babel-template) | 7.29.17 | MIT |
| [@babel/traverse](https://babel.dev/docs/en/next/babel-traverse) | 7.29.20 | MIT |
| [@babel/types](https://babel.dev/docs/en/next/babel-types) | 7.29.20 | MIT |
| [@hookform/resolvers](https://react-hook-form.com) | 7.0.21 | MIT |
| [@img/colour](https://github.com/lovell/colour#readme) | 1.1.0 | MIT |
| [@img/sharp-win32-x64](https://sharp.pixelplumbing.com) | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| [@jridgewell/gen-mapping](https://github.com/jridgewell/sourcemaps/tree/main/packages/gen-mapping) | 0.3.13 | MIT |
| [@jridgewell/remapping](https://github.com/jridgewell/sourcemaps/tree/main/packages/remapping) | 2.3.5 | MIT |
| [@jridgewell/resolve-uri](https://github.com/jridgewell/resolve-uri#readme) | 3.1.2 | MIT |
| [@jridgewell/sourcemap-codec](https://github.com/jridgewell/sourcemaps/tree/main/packages/sourcemap-codec) | 1.5.5 | MIT |
| [@jridgewell/trace-mapping](https://github.com/jridgewell/sourcemaps/tree/main/packages/trace-mapping) | 0.3.31 | MIT |
| [@next/env](https://github.com/vercel/next.js#readme) | 16.5.2 | MIT |
| [@next/safe-image-optimization](https://github.com/vercel-labs/next-safe-image-optimization#readme) | 0.0.5 | MIT |
| [@next/safe-image-optimization-win32-x64-msvc](https://github.com/vercel-labs/next-safe-image-optimization#readme) | 0.0.5 | MIT |
| [@next/swc-win32-x64-msvc](https://github.com/vercel/next.js#readme) | 16.5.2 | MIT |
| [@standard-schema/utils](https://github.com/standard-schema/standard-schema#readme) | 0.3.0 | MIT |
| [@swc/helpers](https://swc.rs) | 0.5.24 | Apache-2.0 |
| [@tanstack/query-core](https://tanstack.com/query) | 5.90.11 | MIT |
| [@tanstack/react-query](https://tanstack.com/query) | 5.90.11 | MIT |
| [baseline-browser-mapping](https://github.com/web-platform-dx/baseline-browser-mapping#readme) | 2.11.44 | Apache-2.0 |
| [browserslist](https://github.com/browserslist/browserslist#readme) | 4.29.6 | MIT |
| [caniuse-lite](https://github.com/browserslist/caniuse-lite#readme) | 1.0.30001833 | CC-BY-4.0 |
| [class-variance-authority](https://github.com/joe-bell/cva#readme) | 0.7.1 | Apache-2.0 |
| [client-only](https://reactjs.org/) | 0.0.1 | MIT |
| [clsx](https://github.com/lukeed/clsx#readme) | 2.1.1 | MIT |
| [convert-source-map](https://github.com/thlorenz/convert-source-map) | 2.0.0 | MIT |
| [date-fns](https://github.com/date-fns/date-fns#readme) | 4.4.0 | MIT |
| [debug](https://github.com/debug-js/debug#readme) | 4.4.3 | MIT |
| [detect-libc](https://github.com/lovell/detect-libc#readme) | 2.1.2 | Apache-2.0 |
| [electron-to-chromium](https://github.com/Kilian/electron-to-chromium#readme) | 1.5.506 | ISC |
| [escalade](https://github.com/lukeed/escalade#readme) | 3.2.0 | MIT |
| [gensync](https://github.com/loganfsmyth/gensync) | 1.0.0-beta.2 | MIT |
| [has-flag](https://github.com/sindresorhus/has-flag#readme) | 4.0.0 | MIT |
| [js-tokens](https://github.com/lydell/js-tokens#readme) | 4.0.0 | MIT |
| [jsesc](https://mths.be/jsesc) | 3.1.0 | MIT |
| [json5](http://json5.org/) | 2.2.3 | MIT |
| [lru-cache](https://github.com/isaacs/node-lru-cache#readme) | 5.1.1 | ISC |
| [lucide-react](https://lucide.dev) | 0.555.0 | ISC |
| [ms](https://github.com/vercel/ms#readme) | 2.1.3 | MIT |
| [nanoid](https://github.com/ai/nanoid#readme) | 3.3.20 | MIT |
| [next](https://nextjs.org) | 16.5.2 | MIT |
| [node-releases](https://github.com/chicoxyzzy/node-releases#readme) | 2.0.69 | MIT |
| [picocolors](https://github.com/alexeyraspopov/picocolors#readme) | 1.1.1 | ISC |
| [postcss](https://postcss.org/) | 8.5.23 | MIT |
| [react](https://react.dev/) | 19.3.1 | MIT |
| [react-dom](https://react.dev/) | 19.3.1 | MIT |
| [react-hook-form](https://react-hook-form.com) | 7.66.1 | MIT |
| [scheduler](https://react.dev/) | 0.28.0 | MIT |
| [semver](https://github.com/npm/node-semver#readme) | 6.3.2, 7.8.6 | ISC |
| [sharp](https://sharp.pixelplumbing.com) | 0.35.6 | Apache-2.0 |
| [source-map-js](https://github.com/7rulnik/source-map-js) | 1.3.0 | BSD-3-Clause |
| [styled-jsx](https://github.com/vercel/styled-jsx#readme) | 5.1.6 | MIT |
| [supports-color](https://github.com/chalk/supports-color#readme) | 7.2.0 | MIT |
| [tailwind-merge](https://github.com/dcastil/tailwind-merge) | 3.4.0 | MIT |
| [update-browserslist-db](https://github.com/browserslist/update-db#readme) | 1.4.0 | MIT |
| [yallist](https://github.com/isaacs/yallist#readme) | 3.1.1 | ISC |
| [zod](https://zod.dev) | 4.6.7 | MIT |
