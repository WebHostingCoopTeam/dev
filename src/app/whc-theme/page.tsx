import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, OL, OsBlock, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "whc-theme local development" };

export default function WhcThemePage() {
  return (
    <>
      <PageTitle
        kicker="whc-theme"
        lede="@webhostingcoop/whc-theme is the shared design system for every WebHosting.coop site: --whc-* design tokens, six theme presets with a React chooser, and the cross-site TopBar/Header/Footer chrome. This page gets it running locally on Linux, macOS, or Windows so you can change a token and watch every specimen repaint."
      >
        whc-theme local development
      </PageTitle>

      <H2 id="layout">How the repo is laid out</H2>
      <P>
        The repo is a pnpm-workspace monorepo with a twist: the publishable package lives at the{" "}
        <strong>repo root</strong>, and the only workspace app is the example specimen site. That is
        deliberate — consumers install the package from npm (or as a plain git dependency) with no path
        fragment, and <C>npm publish</C> runs from the root.
      </P>
      <Code
        label="whc-theme/"
        code={`.                    @webhostingcoop/whc-theme (published from here)
  tokens.css         --whc-* contract (brand-light values)
  tailwind-v4.css    Tailwind v4 entry (tokens + components + dark: variant)
  presets.js         six theme presets, apply/persist helpers, no-FOUC script
  react.js           ThemeProvider / ThemeChooser / useTheme (compiled JS)
  chrome.js          TopBar / Header / Footer cross-site chrome (compiled JS)
  components.css     chooser + chrome styles, driven by --whc-* tokens
  base.css, tokens.js, tailwind-preset.js, assets/
  DESIGN.md          grand design source of truth
  apps/example/      @webhostingcoop/whc-example (private, never published)
  pnpm-workspace.yaml`}
      />
      <P>
        The React components ship as <strong>compiled JS with hand-written <C>.d.ts</C> types</strong>,
        committed to the repo. There is no build step for the package itself and consumers need no{" "}
        <C>transpilePackages</C>. React (<C>^18 || ^19</C>) is an optional peer dependency, so
        token/CSS-only consumers install nothing extra.
      </P>

      <H2 id="setup">Set up and run the example</H2>
      <P>
        Prerequisites: Git, Node 24, and pnpm 12.29.0 — see the{" "}
        <A href="/getting-started">toolchain guide</A> for per-OS installers (fnm/nvm/nvm-windows +
        Corepack). Then:
      </P>
      <OsBlock os="Linux" verified>
        <Code
          label="Linux"
          code={`git clone https://github.com/WebHostingCoopTeam/whc-theme.git
cd whc-theme
pnpm install     # workspace install: theme package + example app
pnpm dev         # example site at http://localhost:3000`}
        />
      </OsBlock>
      <OsBlock os="macOS">
        <Code
          label="macOS"
          code={`git clone https://github.com/WebHostingCoopTeam/whc-theme.git
cd whc-theme
pnpm install
pnpm dev         # example site at http://localhost:3000`}
        />
        <P>
          If port 3000 is taken, the example is a plain Next.js app:{" "}
          <C>pnpm --filter @webhostingcoop/whc-example exec next dev -p 3001</C>.
        </P>
      </OsBlock>
      <OsBlock os="Windows">
        <Code
          label="PowerShell"
          code={`git clone https://github.com/WebHostingCoopTeam/whc-theme.git
cd whc-theme
pnpm install
pnpm dev         # example site at http://localhost:3000`}
        />
        <UL>
          <li>Clone under a short path (for example <C>C:\whc\whc-theme</C>) to stay clear of Windows path-length limits in <C>node_modules</C>.</li>
          <li>If Windows Firewall prompts on first <C>pnpm dev</C>, allow Node.js on private networks.</li>
          <li>Use PowerShell or Git Bash, not <C>cmd.exe</C> — the docs&apos; commands assume a POSIX-ish shell.</li>
        </UL>
      </OsBlock>
      <P>
        Root <C>pnpm dev</C> is an alias for{" "}
        <C>pnpm --filter @webhostingcoop/whc-example dev</C>. The example page is specimens only, under
        the real chrome (<C>site=&quot;example&quot;</C>): preset cards, palette swatches with token
        names and values, typography, buttons/links/form controls, cards/gradient/radii/shadow, logo
        assets, a <C>dark:</C> variant specimen, and a dark-surface preview. Use the header theme
        chooser to preview every preset live.
      </P>

      <H2 id="hot-reload">Token hot-reload: the themer loop</H2>
      <P>
        The example consumes the theme <strong>from source</strong> via the workspace (
        <C>&quot;@webhostingcoop/whc-theme&quot;: &quot;workspace:*&quot;</C> in{" "}
        <C>apps/example/package.json</C>). Edit <C>tokens.css</C>, <C>tailwind-v4.css</C>,{" "}
        <C>components.css</C>, or a preset in <C>presets.js</C> at the repo root and the example
        hot-reloads — no rebuild, no publish, no version bump needed to see your change.
      </P>
      <Callout title="Changing a brand token means changing it in four places">
        If you change a brand token value, update <C>tokens.css</C>, <C>tokens.js</C>, the{" "}
        <C>whc-light</C> preset in <C>presets.js</C>, and the <C>DESIGN.md</C> frontmatter to match.{" "}
        <C>pnpm test</C> cross-checks CSS ↔ JS ↔ presets ↔ DESIGN.md and fails until all four agree —
        that failure is the system working, not a nuisance.
      </Callout>
      <UL>
        <li>The root <C>tailwindcss</C> devDependency exists so <C>tailwind-v4.css</C>&apos;s <C>@import &quot;tailwindcss&quot;</C> resolves from the repo root during local theming. It is a devDependency only; consumers bring their own Tailwind.</li>
        <li>Presets are the dark mode: WHC Dark, OLED, and Copper Ember rewrite every <C>--whc-*</C> token and add the <C>dark</C> class the Tailwind <C>dark:</C> variant keys off. See <A href="/whc-theme/architecture">architecture</A>.</li>
        <li>The example is excluded from the published tarball by the <C>files</C> allowlist in the root <C>package.json</C>.</li>
      </UL>

      <H2 id="commands">Build, test, pack</H2>
      <Table
        head={["Command", "What it does"]}
        rows={[
          [<C key="c">pnpm dev</C>, "Example site with hot reload (port 3000)."],
          [<C key="c">pnpm test</C>, "Token contract tests (node --test): CSS/JS/preset/DESIGN.md agreement, chrome links, publish-workflow shape."],
          [<C key="c">pnpm build</C>, "Tests, then the example production build. This is exactly what the publish workflow runs."],
          [<C key="c">npm pack --dry-run</C>, "Lists the tarball contents without publishing. Verify apps/example is absent and new files you added are present (files allowlist!)."],
          [<C key="c">pnpm audit</C>, "Dependency vulnerabilities. The example app is the only place Next.js enters this repo."],
        ]}
      />
      <Code
        label="Before opening a PR"
        code={`pnpm install --frozen-lockfile
pnpm build
npm pack --dry-run`}
      />
      <H3>Adding a file to the package</H3>
      <OL>
        <li>Add the file at the repo root (or under <C>assets/</C>).</li>
        <li>Add it to the <C>files</C> allowlist in <C>package.json</C>, and to <C>exports</C> if it is an entry point.</li>
        <li>Run <C>npm pack --dry-run</C> and confirm it is in the tarball.</li>
        <li>Document it in the README entries table.</li>
      </OL>

      <H2 id="next">Where to go next</H2>
      <UL>
        <li><A href="/whc-theme/architecture">Presets, chooser &amp; chrome</A> — how the pieces work and the rules for changing them.</li>
        <li><A href="/whc-theme/publishing">Publishing &amp; consuming</A> — OIDC trusted publishing on <C>v*</C> tags, and how a site consumes the package.</li>
        <li><A href="/sites/whc-theme-example">Example site dev environment</A> — the specimen app as a static site in its own right.</li>
      </UL>

      <PrevNext prev={["/getting-started", "Toolchain & repo map"]} next={["/whc-theme/architecture", "Presets, chooser & chrome"]} />
    </>
  );
}
