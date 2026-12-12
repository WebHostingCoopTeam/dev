import type { Metadata } from "next";
import { A, C, Callout, Code, H2, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "webhosting.coop dev environment" };

export default function MainSitePage() {
  return (
    <>
      <PageTitle
        kicker="Static sites"
        lede="The main marketing site as a static Next.js export: App Router + TypeScript, output: export, whc-theme chrome with site=main. It currently previews at preview2027.webhosting.coop; cutover to webhosting.coop happens on approval — do not hardcode the preview host anywhere new."
      >
        webhosting.coop
      </PageTitle>

      <Table
        head={["", ""]}
        rows={[
          ["Repo", <C key="r">WebHostingCoopTeam/webhosting.coop</C>],
          ["Stack", "Next.js 15.5 / React 19 / Tailwind CSS 4.1 / TypeScript, pnpm"],
          ["Chrome", <span key="c"><C>@webhostingcoop/whc-theme</C>, <C>site=&quot;main&quot;</C>, chooser in the TopBar</span>],
          ["Deploy", "GitHub Pages workflow on push to php / NextJS; public/CNAME carries the preview domain"],
          ["Env vars", "None. The site builds with no environment configuration."],
        ]}
      />

      <H2 id="run">Clone, install, run</H2>
      <Code
        label="All operating systems"
        code={`git clone https://github.com/WebHostingCoopTeam/webhosting.coop.git
cd webhosting.coop
pnpm install
pnpm dev          # http://localhost:3000`}
      />
      <P>
        <C>pnpm dev</C> is plain <C>next dev</C> (port 3000). Running another WHC site at the same
        time? <C>pnpm dev -p 3001</C>.
      </P>

      <H2 id="build">Build, verify, preview the export</H2>
      <Code
        code={`pnpm build        # static export into out/
pnpm verify       # routes + internal link/anchor + banned-string checks over out/`}
      />
      <P>
        <C>trailingSlash</C> is false, so routes export as <C>about-us.html</C> and are served
        extensionless at <C>/about-us</C>, matching the legacy PHP URLs (alias stubs and{" "}
        <C>public/.htaccess</C> forward the unified-nav paths). To preview exactly what Pages will
        serve, serve the export — not <C>next start</C>, which does not apply to a static export:
      </P>
      <Code
        label="Preview out/ (any OS)"
        code={`pnpm dlx serve out -l 3000
# or, with Python:  python3 -m http.server 3000 --directory out`}
      />
      <UL>
        <li><C>pnpm verify</C> (<C>scripts/verify.mjs</C>) checks all routes exported, internal links/assets resolve, anchors exist, no internal <C>.php</C> hrefs, and no legacy tracker/library strings. CI runs it after every build; run it before pushing.</li>
        <li><C>python3 scripts/parity.py out php</C> compares visible text against the legacy PHP branch when you need parity evidence.</li>
      </UL>

      <H2 id="deploy">Pages deploy &amp; PR flow</H2>
      <P>
        <C>.github/workflows/pages.yml</C> builds on push to <C>php</C> or <C>NextJS</C> (and manual
        dispatch): pnpm from <C>packageManager</C> via <C>pnpm/action-setup</C>, Node 24,{" "}
        <C>pnpm install --frozen-lockfile</C>, <C>pnpm build</C>, <C>pnpm verify</C>, then{" "}
        <C>upload-pages-artifact</C> / <C>deploy-pages</C>. Branch, PR against the default branch,
        maintainer merges — merging is deploying to the preview domain until cutover.
      </P>
      <Callout title="Preview host is temporary">
        <C>public/CNAME</C> currently carries <C>preview2027.webhosting.coop</C>. At cutover it flips
        to <C>webhosting.coop</C>. Reference the site as webhosting.coop in code and docs; mention the
        preview host only as the current preview.
      </Callout>
      <P>
        Design deltas for this site (Persuade mode, legacy white page background, CTA recipes) live in
        its <C>DESIGN.md</C>; shared tokens/chrome are{" "}
        <A href="/whc-theme/architecture">whc-theme&apos;s</A>.
      </P>

      <PrevNext prev={["/whc-theme/publishing", "Publishing & consuming"]} next={["/sites/blog", "Blog dev environment"]} />
    </>
  );
}
