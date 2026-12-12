import type { Metadata } from "next";
import { A, C, Callout, Code, H2, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Presets, chooser & chrome" };

export default function ArchitecturePage() {
  return (
    <>
      <PageTitle
        kicker="whc-theme"
        lede="One token contract, six complete presets, a chooser that persists across sites, and identical header/footer chrome everywhere. This page is the architecture a contributor needs before changing any of it. The normative design values live in the package's DESIGN.md — this page explains the mechanism, not the palette."
      >
        Presets, chooser &amp; chrome
      </PageTitle>

      <H2 id="tokens">Tokens are the contract</H2>
      <P>
        Every color, radius, and shadow is a <C>--whc-*</C> CSS custom property defined in{" "}
        <C>tokens.css</C> (brand-light values). Tailwind utilities (<C>bg-primary-500</C>,{" "}
        <C>text-ink</C>, <C>bg-surface</C>, <C>rounded-whc-lg</C>…), the prebuilt chrome, and
        hand-written CSS all resolve through those variables. The <C>--whc-*</C> names are the stable
        contract: values may be tuned in minor releases, names do not change without a major bump.
      </P>
      <Callout title="The Token Rule">
        No raw hex in consumer code. If a color is not a <C>--whc-*</C> token (or a Tailwind utility
        resolving to one), it does not ship — that is what keeps presets and cross-site chrome working.
        Site-local surfaces get site-local tokens in that site&apos;s <C>DESIGN.md</C> deltas, still
        resolving from theme tokens outside brand-light.
      </Callout>

      <H2 id="presets">Six presets, each a complete token set</H2>
      <P>
        Each preset rewrites <strong>every</strong> <C>--whc-*</C> token, so switching never leaves
        stale variables from the previous theme:
      </P>
      <Table
        head={["Preset", "Category", "Dark"]}
        rows={[
          [<C key="p">whc-light</C>, "brand (default, exactly tokens.css)", "no"],
          [<C key="p">whc-dark</C>, "brand", "yes"],
          [<C key="p">parchment</C>, "light", "no"],
          [<C key="p">solarized</C>, "light", "no"],
          [<C key="p">oled</C>, "dark", "yes"],
          [<C key="p">copper-ember</C>, "dark", "yes"],
        ]}
      />
      <UL>
        <li>Dark presets add the <C>dark</C> class and <C>data-theme=&quot;&lt;preset-id&gt;&quot;</C> to <C>&lt;html&gt;</C> and set <C>color-scheme: dark</C>. Tailwind&apos;s <C>dark:</C> variant is keyed to that class (<C>@custom-variant</C> in <C>tailwind-v4.css</C>), so <C>dark:</C> follows the chosen preset, not the OS.</li>
        <li>First visits follow <C>prefers-color-scheme</C> (WHC Light vs WHC Dark) and nothing is stored until the visitor picks a theme.</li>
        <li>Picking a theme persists immediately: cookie <C>whc-theme</C> with <C>Domain=.webhosting.coop</C> on <C>*.webhosting.coop</C> hosts — so the choice follows the visitor across the main site, Townhall, the blog, and these docs — and <C>localStorage</C> everywhere else. No consent modal: picking a theme is the consent, and the cookie carries only the preset id.</li>
        <li><C>themeInitScript</C> (from the <C>presets</C> entry) stamps the resolved preset on <C>&lt;html&gt;</C> before first paint, so there is no flash of the wrong theme. Every consumer layout includes it.</li>
      </UL>
      <P>
        Framework-agnostic use: <C>applyThemeVariables(presetOrId)</C> from the <C>presets</C> entry
        sets variables/class/<C>data-theme</C> on <C>&lt;html&gt;</C> (or a root you pass);{" "}
        <C>getThemeById</C>, <C>themePresets</C>, and the persistence helpers (
        <C>readStoredThemeId</C>, <C>persistThemeId</C>, <C>resolveInitialThemeId</C>) are exported
        too.
      </P>

      <H2 id="chooser">ThemeProvider &amp; ThemeChooser</H2>
      <P>
        The <C>react</C> entry exports <C>ThemeProvider</C>, <C>ThemeChooser</C>, and <C>useTheme</C>{" "}
        as compiled JS with types. Wrap the app in <C>ThemeProvider</C>; the chooser itself normally
        arrives inside the chrome <C>Header</C> (pass <C>showThemeChooser</C> to <C>TopBar</C> instead
        if a site wants it in the utility bar — the main site does exactly that and hides the header
        one).
      </P>

      <H2 id="chrome">Cross-site chrome</H2>
      <P>
        The <C>chrome</C> entry exports <C>TopBar</C>, <C>Header</C>, and <C>Footer</C>. Every WHC site
        renders the same three components with a <C>site</C> prop —{" "}
        <C>main | townhall | blog | dev | example</C> (the <C>dev</C> value landed in 0.1.4) — so the
        unified nav (Hosting / Membership / About / Contact on webhosting.coop, relative on{" "}
        <C>main</C> and absolute elsewhere), Townhall/Blog/Dev links, dashboard login, phone number,
        and theme chooser cannot drift per-site.
      </P>
      <Code
        label="Consumer layout (Next.js / Tailwind v4)"
        code={`import { themeInitScript } from "@webhostingcoop/whc-theme/presets";
import { ThemeProvider } from "@webhostingcoop/whc-theme/react";
import { Footer, Header, TopBar } from "@webhostingcoop/whc-theme/chrome";
import logo from "@webhostingcoop/whc-theme/assets/new-logo.svg";
import footerLogo from "@webhostingcoop/whc-theme/assets/new-footer-logo.svg";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <TopBar site="dev" />
          <Header site="dev" logoSrc={logo.src} localNav={/* site links */} />
          {children}
          <Footer site="dev" logoSrc={footerLogo.src} />
        </ThemeProvider>
      </body>
    </html>
  );
}`}
      />
      <UL>
        <li>Site-specific items go in the <C>localNav</C> slot (or children); the logo is passed as <C>logoSrc</C> from the package assets through your bundler, because asset URL handling belongs to the consumer. A text wordmark renders when it is omitted.</li>
        <li><C>companyNav</C> moves About/Contact into a COMPANY dropdown with your extra items (the main site&apos;s legacy grouping).</li>
        <li>Restyling the chrome per-site is out of bounds — change it in whc-theme, ship it to everyone, and let consumers bump.</li>
        <li>Styling is plain CSS on the tokens (<C>components.css</C>, already imported by <C>tailwind-v4.css</C> and <C>base.css</C>), so chrome repaints with the active preset and needs no icon library.</li>
      </UL>

      <H2 id="entries">Package entries</H2>
      <Table
        head={["Import", "What it is"]}
        rows={[
          [<C key="e">@webhostingcoop/whc-theme/tailwind-v4.css</C>, "Primary entry. Tailwind v4 theme + tokens; imports tailwindcss itself. Do not also @import \"tailwindcss\"."],
          [<C key="e">…/tokens.css</C>, "Framework-agnostic --whc-* custom properties on :root."],
          [<C key="e">…/base.css</C>, "Minimal element defaults on the tokens (imports tokens + components)."],
          [<C key="e">…/tokens</C>, "Tokens as JS values, for canvas/SVG/meta theme-color."],
          [<C key="e">…/presets</C>, "Presets + apply/persist helpers + themeInitScript (framework-agnostic)."],
          [<C key="e">…/react</C>, "ThemeProvider / ThemeChooser / useTheme (React peer)."],
          [<C key="e">…/chrome</C>, "TopBar / Header / Footer (React peer)."],
          [<C key="e">…/components.css</C>, "Chooser + chrome styles. Import directly only with bare tokens.css."],
          [<C key="e">…/assets/*</C>, "Logo SVGs."],
          [<C key="e">…/tailwind-preset</C>, "Tailwind v3 preset, legacy/external consumers only."],
        ]}
      />
      <P>
        Load Raleway however your app already does (for example <C>next/font</C> with{" "}
        <C>variable: &quot;--font-raleway&quot;</C>); <C>--whc-font-sans</C> prefers{" "}
        <C>--font-raleway</C> and falls back to a locally available Raleway. The grand design source of
        truth is{" "}
        <A href="https://github.com/WebHostingCoopTeam/whc-theme/blob/main/DESIGN.md">
          whc-theme&apos;s DESIGN.md
        </A>
        ; each site keeps a deltas-only <C>DESIGN.md</C> and inherits everything shared.
      </P>

      <PrevNext prev={["/whc-theme", "whc-theme local development"]} next={["/whc-theme/publishing", "Publishing & consuming"]} />
    </>
  );
}
