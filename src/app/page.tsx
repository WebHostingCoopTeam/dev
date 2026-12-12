import Link from "next/link";
import { A, C, Callout, Code, H2, P, PageTitle, Table } from "@/components/docs";

const CARDS: [string, string, string][] = [
  ["/getting-started", "Toolchain & repo map", "Git, Node 24, and pnpm 12.29.0 on Linux, macOS, and Windows — plus which repo is which."],
  ["/whc-theme", "whc-theme local development", "Clone the shared theme, run the example site, edit tokens with hot reload, test, and pack."],
  ["/whc-theme/architecture", "Presets, chooser & chrome", "How the six presets, ThemeProvider/ThemeChooser, and TopBar/Header/Footer fit together."],
  ["/sites/webhosting-coop", "Static sites", "Full dev environments for webhosting.coop, the blog, this dev site, and the theme example."],
  ["/townhall", "Townhall on Docker Compose", "The Linux-only Compose stack: app, file-backed stores, mock or real LDAP, seed and reset."],
  ["/hestia", "HestiaNG locally & theming", "Run the Next.js Hestia panel in fixture mode — no server needed — and build a theme for it."],
  ["/troubleshooting", "Troubleshooting", "Frozen-lockfile failures, port collisions, stale themes, and other known traps."],
];

export default function HomePage() {
  return (
    <>
      <PageTitle
        kicker="dev.webhosting.coop"
        lede="Everything a contributor needs to run the WebHosting.coop sites locally: the shared whc-theme package, each static site's dev environment, and Townhall under Docker Compose. Commands are labeled by operating system; Linux steps are verified, macOS and Windows steps are marked unverified until a contributor confirms them on real hardware."
      >
        Developer documentation
      </PageTitle>

      <div className="mb-10 grid max-w-3xl gap-4 sm:grid-cols-2">
        {CARDS.map(([href, title, body]) => (
          <Link
            key={href}
            href={href}
            className="rounded-whc-lg border border-line bg-surface p-5 shadow-whc transition hover:border-primary"
          >
            <span className="mb-1 block text-lg font-bold text-ink">{title}</span>
            <span className="leading-relaxed text-body">{body}</span>
          </Link>
        ))}
      </div>

      <H2>The stack, everywhere</H2>
      <P>
        Every WebHosting.coop property converges on the same toolchain so a fix learned on one site
        transfers to the others: <strong>Node 24</strong>, <strong>pnpm 12.29.0</strong> (pinned per
        repo in <C>packageManager</C>), <strong>Next.js 15.5</strong>, <strong>React 19</strong>,{" "}
        <strong>Tailwind CSS 4.1</strong>, and the shared{" "}
        <A href="https://www.npmjs.com/package/@webhostingcoop/whc-theme">@webhostingcoop/whc-theme</A>{" "}
        package for tokens, presets, and cross-site chrome.
      </P>
      <Table
        head={["Site", "Repo", "Production", "Local port"]}
        rows={[
          ["Main site", <C key="r">WebHostingCoopTeam/webhosting.coop</C>, "webhosting.coop (preview2027.webhosting.coop until cutover)", "3000"],
          ["Blog", <C key="r">WebHostingCoopTeam/blog</C>, "blog.webhosting.coop", "3000"],
          ["Dev docs (this site)", <C key="r">WebHostingCoopTeam/dev</C>, "dev.webhosting.coop", "3005"],
          ["Theme package + example", <C key="r">WebHostingCoopTeam/whc-theme</C>, "npm: @webhostingcoop/whc-theme", "3000 (example)"],
          ["Townhall", <C key="r">WebHostingCoopTeam/townhall</C>, "townhall.webhosting.coop", "3000 (Compose)"],
        ]}
      />
      <Callout title="Ports collide on purpose — override when running several sites">
        Most sites default to port 3000 because each repo is normally developed alone. This dev site
        defaults to 3005 so it can run beside the site you are documenting. To run any other site on a
        different port, append <C>-p &lt;port&gt;</C> to its dev command, for example{" "}
        <C>pnpm dev -p 3001</C> — except Townhall, whose script already pins <C>-p 3000</C>; use{" "}
        <C>pnpm --filter townhall exec next dev -p 3001</C> there.
      </Callout>

      <H2>Fastest path</H2>
      <P>
        With Git, Node 24, and Corepack set up (<A href="/getting-started">toolchain guide</A>), any
        static site is three commands:
      </P>
      <Code
        label="Any OS, once the toolchain is installed"
        code={`git clone https://github.com/WebHostingCoopTeam/dev.git
cd dev
pnpm install
pnpm dev        # http://localhost:3005`}
      />
      <P>
        Townhall is the exception: it is a stateful app (LegitBlock ledger, forum store, LDAP auth),
        so it runs under <A href="/townhall">Docker Compose on Linux</A> instead of a static export.
      </P>
    </>
  );
}
