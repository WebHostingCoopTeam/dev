# WebHosting.coop developer docs

[![GitHub Pages](https://github.com/WebHostingCoopTeam/dev/actions/workflows/pages.yml/badge.svg)](https://github.com/WebHostingCoopTeam/dev/actions/workflows/pages.yml)
[![License: GPL-3.0-only](https://img.shields.io/badge/license-GPL--3.0--only-blue.svg)](LICENSE)

The developer documentation site for WebHosting.coop, live at
[dev.webhosting.coop](https://dev.webhosting.coop): whc-theme local
development on Windows/macOS/Linux, a full dev environment page per
static site, and the Townhall Docker Compose stack (under
[`townhall/`](townhall/)).

## Stack

Aligned across WebHosting.coop properties: **Next.js 15.5, React 19,
Tailwind CSS 4.1**, TypeScript, **pnpm 12.29.0** (`packageManager`).
Static export (`output: "export"`, `trailingSlash: false`, images
unoptimized, no basePath) deployed to GitHub Pages; `public/CNAME`
carries `dev.webhosting.coop`.

Design tokens, presets, theme chooser, and cross-site chrome come from
[`@webhostingcoop/whc-theme`](https://www.npmjs.com/package/@webhostingcoop/whc-theme)
`^0.1.4` with `site="dev"`. [DESIGN.md](DESIGN.md) holds this site's
Read-mode deltas; the package's DESIGN.md is the grand source of truth.

## Develop / build / verify

```sh
pnpm install
pnpm dev          # http://localhost:3005 (3005 so docs run beside a site on 3000)
pnpm build        # static export into out/
pnpm verify       # routes + internal link/anchor checks over out/
pnpm dlx serve out -l 3005   # preview the export as Pages serves it
```

Pages are TSX under `src/app/`, composed from the primitives in
`src/components/docs.tsx`; sidebar order is in
`src/components/sidebar.tsx`. OS-specific instructions are stacked and
labeled (Linux verified; macOS/Windows marked unverified until
confirmed). New page? Add it to the sidebar and to
`scripts/verify.mjs`'s route list.

## Townhall stack

[`townhall/`](townhall/) contains the Linux Docker Compose stack for
Townhall (compose file, Dockerfile, `.env.example`, LDAP seed). It
expects sibling `dev/` and `townhall/` clones. Documented at
[dev.webhosting.coop/townhall](https://dev.webhosting.coop/townhall).

## Deploy

Push to `main` → `.github/workflows/pages.yml` (pnpm from
`packageManager`, frozen-lockfile install, build, verify,
upload-pages-artifact, deploy-pages). Merging a PR is deploying.

## License

GPL-3.0-only. See [LICENSE](LICENSE). Contributions welcome — see
[CONTRIBUTING.md](CONTRIBUTING.md).
