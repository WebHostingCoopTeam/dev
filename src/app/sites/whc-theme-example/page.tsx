import type { Metadata } from "next";
import { A, C, Code, H2, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "whc-theme example dev environment" };

export default function ExamplePage() {
  return (
    <>
      <PageTitle
        kicker="Static sites"
        lede="apps/example inside the whc-theme repo is the theme's specimen site: every preset, token, and chrome element on one page, consuming the package from workspace source so edits hot-reload. It is private and never published or deployed — its job is to make theme changes visible before they ship."
      >
        whc-theme example
      </PageTitle>

      <Table
        head={["", ""]}
        rows={[
          ["Repo / path", <span key="r"><C>WebHostingCoopTeam/whc-theme</C>, <C>apps/example/</C> (<C>@webhostingcoop/whc-example</C>, private)</span>],
          ["Stack", "Next.js 15.5 / React 19 / Tailwind CSS 4.1, plain JS (no TypeScript)"],
          ["Theme source", <span key="c"><C>&quot;@webhostingcoop/whc-theme&quot;: &quot;workspace:*&quot;</C> — root package source, hot-reloaded</span>],
          ["Deploy", "None. Excluded from the npm tarball by the root files allowlist."],
          ["Env vars", "None."],
        ]}
      />

      <H2 id="run">Run it</H2>
      <P>From the whc-theme repo root (full setup in <A href="/whc-theme">whc-theme local development</A>):</P>
      <Code
        label="All operating systems"
        code={`pnpm install
pnpm dev          # root alias: example at http://localhost:3000`}
      />
      <P>
        Equivalent explicit form: <C>pnpm --filter @webhostingcoop/whc-example dev</C>. For a
        different port: <C>pnpm --filter @webhostingcoop/whc-example exec next dev -p 3004</C>.
      </P>

      <H2 id="build">Build &amp; preview</H2>
      <Code
        code={`pnpm build        # from repo root: contract tests + example production build
# example only:
pnpm --filter @webhostingcoop/whc-example build
pnpm --filter @webhostingcoop/whc-example start   # next start, port 3000`}
      />
      <UL>
        <li>The example is <strong>not</strong> a static export (no <C>output: &quot;export&quot;</C>), so <C>next start</C> is the correct preview here — unlike the Pages sites.</li>
        <li>No <C>transpilePackages</C>: the theme ships compiled JS, and the example proves consumers need none.</li>
        <li>Specimens live in <C>apps/example/app/page.js</C> under the real chrome (<C>site=&quot;example&quot;</C>, specimen anchors as the local-nav slot). Adding a token or component? Add its specimen here in the same PR.</li>
        <li>Check every preset with the header chooser before shipping a token change — dark presets are where stale-token bugs hide.</li>
      </UL>

      <PrevNext prev={["/sites/dev", "This dev site"]} next={["/townhall", "Townhall Docker Compose"]} />
    </>
  );
}
