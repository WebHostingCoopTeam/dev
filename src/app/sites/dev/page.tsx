import type { Metadata } from "next";
import { A, C, Code, H2, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "This dev site's dev environment" };

export default function DevSitePage() {
  return (
    <>
      <PageTitle
        kicker="Static sites"
        lede="This site (dev.webhosting.coop) is itself a WHC static site and the reference consumer for whc-theme's site=dev chrome. If you are fixing these docs, this is your loop — it is also the smallest complete example of the pattern every static site follows."
      >
        This dev site
      </PageTitle>

      <Table
        head={["", ""]}
        rows={[
          ["Repo", <C key="r">WebHostingCoopTeam/dev</C>],
          ["Stack", "Next.js 15.5 / React 19 / Tailwind CSS 4.1 / TypeScript, pnpm 12.29.0"],
          ["Chrome", <span key="c"><C>@webhostingcoop/whc-theme ^0.1.4</C>, <C>site=&quot;dev&quot;</C></span>],
          ["Deploy", "GitHub Pages workflow on push to main; public/CNAME = dev.webhosting.coop, HTTPS enforced"],
          ["Env vars", "None."],
          ["Also in this repo", <span key="c"><C>townhall/</C> — the Townhall <A href="/townhall">Docker Compose stack</A> (compose file, Dockerfile, .env.example, LDAP seed). It is not part of the site build.</span>],
        ]}
      />

      <H2 id="run">Clone, install, run</H2>
      <Code
        label="All operating systems"
        code={`git clone https://github.com/WebHostingCoopTeam/dev.git
cd dev
pnpm install
pnpm dev          # http://localhost:3005`}
      />
      <P>
        Port <strong>3005</strong> is deliberate: docs usually run beside the site being documented,
        and every other WHC site defaults to 3000. Override with <C>pnpm dev -p &lt;port&gt;</C> if
        3005 is taken.
      </P>

      <H2 id="build">Build, verify, preview</H2>
      <Code
        code={`pnpm build        # static export into out/
pnpm verify       # every docs route exported + internal links/anchors resolve
pnpm dlx serve out -l 3005   # preview the export exactly as Pages serves it`}
      />
      <UL>
        <li>Pages are TSX under <C>src/app/</C>, composed from the primitives in <C>src/components/docs.tsx</C> (<C>PageTitle</C>, <C>H2</C>, <C>Code</C>, <C>OsBlock</C>, <C>Table</C>, <C>Callout</C>). Sidebar order lives in <C>src/components/sidebar.tsx</C> — add new pages there and to <C>scripts/verify.mjs</C>&apos;s route list.</li>
        <li>OS-specific steps are stacked and labeled with <C>OsBlock</C>, never tabbed away: Linux verified, macOS/Windows marked unverified until confirmed. Keep that honesty when you edit.</li>
        <li><C>output: &quot;export&quot;</C>, <C>trailingSlash: false</C> (extensionless URLs), images unoptimized, no basePath (custom-domain root).</li>
      </UL>

      <H2 id="deploy">Pages deploy &amp; PR flow</H2>
      <P>
        <C>.github/workflows/pages.yml</C> on push to <C>main</C>: pnpm from <C>packageManager</C> via{" "}
        <C>pnpm/action-setup</C>, Node 24, <C>pnpm install --frozen-lockfile</C>, <C>pnpm build</C>,{" "}
        <C>pnpm verify</C>, <C>upload-pages-artifact</C> (<C>out/</C>), <C>deploy-pages</C>. Branch → PR
        → maintainer merge → live at dev.webhosting.coop.
      </P>
      <P>
        When a command in these docs changes in its home repo (a script renamed, a port moved), fix the
        docs in the same breath — a docs page that lies is worse than no page. Design deltas for this
        site are in its <C>DESIGN.md</C> (Read mode over the whc-theme grand design).
      </P>

      <PrevNext prev={["/sites/blog", "Blog"]} next={["/sites/whc-theme-example", "whc-theme example"]} />
    </>
  );
}
