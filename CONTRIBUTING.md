# Contributing to dev.webhosting.coop

Thanks for helping improve WebHosting.coop. This repo is part of the
[WebHostingCoopTeam](https://github.com/WebHostingCoopTeam) properties;
developer documentation for all of them lives at
[dev.webhosting.coop](https://dev.webhosting.coop).

## Setup

- Node.js (see `engines` in `package.json`; CI uses Node 24).
- pnpm **12.29.0**, pinned via the `packageManager` field in
  `package.json` — `corepack enable` will pick it up automatically.

```sh
pnpm install --frozen-lockfile
```

## Before opening a pull request

```sh
pnpm build
pnpm verify
```

- Merging to `main` deploys https://dev.webhosting.coop via GitHub Pages, so the build and verify steps must pass.
- New pages must be added to the sidebar and to `scripts/verify.mjs`'s route list.

- Keep pull requests focused; describe what changed and why.
- Never commit secrets, tokens, or `.env` files (`.env.example` is the
  template to copy from).
- By contributing you agree your contributions are licensed under
  GPL-3.0-only, the license of this repository (see `LICENSE`).
- Please follow the [Code of Conduct](CODE_OF_CONDUCT.md); report
  security issues per [SECURITY.md](SECURITY.md), not as public issues.
