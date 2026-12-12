---
name: WebHosting.coop developer docs (dev.webhosting.coop)
description: Read-mode documentation deltas over the shared whc-theme system — commands first, OS-labeled, honestly verified.
# Frontmatter tokens below are dev-site-local values only. Brand tokens
# (primary/accent scales, ink/text/bg/surface/border, Raleway, radii,
# shadow, gradient) are owned by @webhostingcoop/whc-theme; its DESIGN.md
# is the grand source of truth:
# https://github.com/WebHostingCoopTeam/whc-theme/blob/main/DESIGN.md
typography:
  display:
    fontFamily: "var(--font-raleway, \"Raleway\"), \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.2
  headline:
    fontFamily: "var(--font-raleway, \"Raleway\"), \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "var(--font-raleway, \"Raleway\"), \"Helvetica Neue\", Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    lineHeight: 1.6
layout:
  container: "72rem"
  sidebar: "15rem"
  prose-max: "48rem"
components:
  code-block:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.primary-100}"
    rounded: "{rounded.whc-lg}"
    padding: "1rem"
  os-badge:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.whc-pill}"
    padding: "0.125rem 0.75rem"
  sidebar-active:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.whc}"
  callout-note:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.primary}"
    rounded: "{rounded.whc-lg}"
  callout-warn:
    backgroundColor: "{colors.accent-50}"
    borderColor: "{colors.accent-600}"
    rounded: "{rounded.whc-lg}"
---

# Design System: WebHosting.coop developer docs

## Overview

**Creative North Star: "The Cooperative Workshop Manual"**

This file records only what is specific to the developer documentation
at [dev.webhosting.coop](https://dev.webhosting.coop/). Everything
brand-level — the WHC blues, the amber-to-copper accent ramp, Raleway,
radii, the brand gradient, shared header/footer chrome, and theme
presets — is defined once in
[`@webhostingcoop/whc-theme`](https://github.com/WebHostingCoopTeam/whc-theme),
whose `DESIGN.md` is the grand source of truth. When this file and the
theme disagree on a brand token, the theme wins; fix it there, not
here. The frontmatter above therefore carries only dev-site-local
values (type scale for docs, layout widths, docs component recipes);
shared tokens are referenced by name (`--whc-primary`, `--whc-accent`,
`--whc-radius`, …) and consumed via the theme's Tailwind v4 entry.

This is a **Read-mode** surface: a contributor arrives with a task
("run whc-theme on Windows", "reset Townhall") and leaves with commands
that worked. It is not a marketing page and not a product UI. The
chrome is the package's (`site="dev"`, landed in whc-theme 0.1.4); the
page body is a sidebar + prose column, and code blocks are the payload.

**Key Characteristics:**

- Commands first: every task page leads with what to run, then why.
- OS-separated instructions, stacked and labeled — never hidden behind
  tabs, so pages print, search, and screen-read in order.
- Honest verification labels: Linux steps verified; macOS/Windows
  steps marked unverified until confirmed on real hardware.
- Token-only styling: no raw hex in this repo; presets repaint docs
  like every other WHC site, including code blocks (primary-deep
  ground, primary-100 text — both flip correctly in dark presets).
- One accent signal: amber marks the single most important thing on a
  screen (active sidebar item is primary-filled; link underlines and
  warning callouts carry the accent), per the grand One Signal Rule.

## Layout

- Container 72rem; sidebar 15rem sticky on `lg`, collapsible menu
  button below `lg`; prose capped at 48rem for readable line length.
- Page structure: kicker (section), H1, lede, then H2 sections with
  anchor ids, prev/next footer following sidebar order.
- Tables scroll horizontally inside their border on narrow screens;
  code blocks scroll horizontally, never wrap commands.

## Components

Docs primitives live in `src/components/docs.tsx`: `PageTitle`, `H2`,
`H3`, `P`, `UL`/`OL`, `C` (inline code on surface), `A` (primary link,
accent underline), `Code` (labeled block, primary-deep ground),
`Callout` (note = surface/primary edge; warn = accent-50/accent-600
edge), `OsBlock` (OS badge + verified/unverified label), `Table`,
`PrevNext`. Sidebar navigation is `src/components/sidebar.tsx`; its
order is the reading order and the prev/next order.

## Do's and Don'ts

- Do label every OS-specific step and keep the verified/unverified
  distinction truthful when editing.
- Do keep commands copy-exact: plain strings in `Code`, no shell
  prompts, no output mixed into command blocks.
- Don't restyle chrome, chooser, or tokens here — that is whc-theme's
  job, shipped to every site at once.
- Don't add tabbed OS switchers, accordions for primary instructions,
  or client-side search chrome; static, stacked, and searchable wins.
- Don't hardcode the main site's preview host (preview2027) as if
  permanent; it is the current preview until cutover.
