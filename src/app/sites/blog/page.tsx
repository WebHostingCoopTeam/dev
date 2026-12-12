import type { Metadata } from "next";
import { A, C, Callout, Code, H2, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Blog dev environment" };

export default function BlogPage() {
  return (
    <>
      <PageTitle
        kicker="Static sites"
        lede="The tech blog at blog.webhosting.coop: Next.js + Contentlayer2 MDX (forked from the Tailwind Next.js starter blog), whc-theme chrome with site=blog, static export to GitHub Pages. Writing a post is adding an MDX file; everything else is the standard WHC loop."
      >
        Blog
      </PageTitle>

      <Table
        head={["", ""]}
        rows={[
          ["Repo", <C key="r">WebHostingCoopTeam/blog</C>],
          ["Stack", "Next.js 15.5 / React 19 / Tailwind CSS 4.1 / Contentlayer2, pnpm"],
          ["Content", <span key="c">MDX in <C>data/blog/</C>, authors in <C>data/authors/</C>, site config in <C>data/siteMetadata.js</C></span>],
          ["Deploy", "GitHub Pages workflow on push to main, with EXPORT/UNOPTIMIZED env (below)"],
        ]}
      />

      <H2 id="run">Clone, install, run</H2>
      <Code
        label="All operating systems"
        code={`git clone https://github.com/WebHostingCoopTeam/blog.git
cd blog
pnpm install
pnpm dev          # http://localhost:3000`}
      />
      <P>
        <C>pnpm dev</C> runs <C>cross-env INIT_CWD=$PWD next dev</C> (Contentlayer needs the init
        directory); <C>pnpm start</C> is also a dev server in this repo — a starter-template quirk, not
        a production server. Port 3000 by default; <C>pnpm dev -p 3002</C> to run beside another site.
      </P>
      <Callout title="Windows note" tone="warn">
        The dev/build scripts use <C>cross-env</C> and <C>$PWD</C> expansion. They are written for
        POSIX shells; on Windows run them from Git Bash or WSL, not PowerShell/cmd. Unverified on
        Windows — corrections welcome.
      </Callout>

      <H2 id="build">Build &amp; preview the export</H2>
      <P>
        Unlike the other static sites, the blog&apos;s export is <strong>opt-in via environment
        variables</strong> in <C>next.config.js</C>: <C>EXPORT</C> switches on{" "}
        <C>output: &quot;export&quot;</C>, <C>UNOPTIMIZED</C> disables image optimization, and{" "}
        <C>BASE_PATH</C> sets a base path (empty on the custom domain). A bare <C>pnpm build</C>{" "}
        produces a server build; the Pages workflow builds the export:
      </P>
      <Code
        label="Exactly what CI builds (Linux/macOS shell)"
        code={`EXPORT=1 UNOPTIMIZED=1 pnpm build   # static export into out/ + postbuild (RSS/sitemap)
pnpm dlx serve out -l 3000          # preview the export`}
      />
      <UL>
        <li><C>pnpm build</C> also runs <C>scripts/postbuild.mjs</C> (RSS feed, sitemap) after <C>next build</C>.</li>
        <li><C>pnpm serve</C> is <C>next start</C> for the non-export build; <C>pnpm analyze</C> builds with the bundle analyzer (<C>ANALYZE=true</C>).</li>
        <li><C>trailingSlash</C> is true here (routes export as directories), unlike webhosting.coop and dev.</li>
      </UL>

      <H2 id="env">Environment variables</H2>
      <P>
        None are required to build or write posts. Optional integrations read from{" "}
        <C>.env.local</C> (see <C>.env.example</C> in the repo):
      </P>
      <Table
        head={["Variable", "Purpose"]}
        rows={[
          [<C key="v">NEXT_PUBLIC_GISCUS_REPO</C>, "Giscus comments (plus REPOSITORY_ID / CATEGORY / CATEGORY_ID)."],
          [<C key="v">NEXT_UMAMI_ID</C>, "Umami analytics website id."],
          [<C key="v">NEXT_PUBLIC_UTTERANCES_REPO</C>, "Utterances comments (alternative provider)."],
          [<C key="v">NEXT_PUBLIC_DISQUS_SHORTNAME</C>, "Disqus comments (alternative provider)."],
          [<C key="v">EXPORT / UNOPTIMIZED / BASE_PATH</C>, "Build-time export switches, set by the Pages workflow."],
        ]}
      />
      <P>
        The <C>.env.example</C> also lists newsletter-provider keys inherited from the starter template;
        only configure the provider actually selected in <C>data/siteMetadata.js</C>.
      </P>

      <H2 id="deploy">Pages deploy &amp; PR flow</H2>
      <P>
        <C>.github/workflows/pages.yml</C> on push to <C>main</C>: pnpm from <C>packageManager</C>,
        frozen-lockfile install, <C>pnpm build</C> with <C>EXPORT=1</C>, <C>UNOPTIMIZED=1</C>, and{" "}
        <C>BASE_PATH</C> from <C>configure-pages</C>, then upload/deploy Pages. New post = MDX file +
        PR; merging publishes it. Design deltas (Read mode) are in the blog&apos;s <C>DESIGN.md</C>;
        shared system is <A href="/whc-theme/architecture">whc-theme&apos;s</A>.
      </P>

      <PrevNext prev={["/sites/webhosting-coop", "webhosting.coop"]} next={["/sites/dev", "This dev site"]} />
    </>
  );
}
