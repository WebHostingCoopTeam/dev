import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Theming HestiaNG" };

export default function HestiaThemingPage() {
  return (
    <>
      <PageTitle
        kicker="HestiaNG"
        lede="A HestiaNG theme is one CSS file of variables (plus optional component overrides) in web/css/src/themes/. A build step bundles it into the panel, users pick it per account, and the WebHosting.coop theme is the worked example of going all the way: brand tokens, logo, typography, and a preset chooser."
      >
        Theming HestiaNG
      </PageTitle>

      <Callout title="Start from the example, not from scratch">
        <A href="https://github.com/HestiaNG/hestia-ng-theme-example">HestiaNG/hestia-ng-theme-example</A>{" "}
        is a generic, copyable theme with every variable documented inline and a preview harness.
        Copy it, rename it, change the values. The panel itself runs locally in{" "}
        <A href="/hestia">fixture mode</A> — no Hestia server needed while you iterate.
      </Callout>

      <H2 id="how">How theming works</H2>
      <UL>
        <li><strong>Source:</strong> <C>web/css/src/themes/&lt;name&gt;.css</C> in the hestiacp repo. <C>default.css</C> is the full stylesheet defining every variable; <C>dark.css</C>, <C>flat.css</C>, and <C>vestia.css</C> are override layers with a <C>Theme Name / Author / Website</C> header comment.</li>
        <li><strong>Build:</strong> <C>apps/panel/scripts/build-theme.mjs</C> bundles every <C>themes/*.css</C> with lightningcss into committed <C>apps/panel/public/hestia/themes/&lt;name&gt;.min.css</C>, and copies the webfonts, FontAwesome fonts, logos, and favicon they reference. A new theme file is auto-discovered by the bundler.</li>
        <li><strong>Selection:</strong> theme is a per-user account setting (the <C>THEME</C> field, changed with <C>v-change-user-theme</C>; <C>v-list-sys-themes</C> lists what is installed). The panel serves the selected theme&apos;s bundled CSS.</li>
        <li><strong>Drift gate:</strong> CI re-runs the bundler with <C>--check</C> and fails if committed bundles differ from sources — always commit both.</li>
      </UL>

      <H2 id="loop">The edit–reload loop</H2>
      <Code
        label="Linux / macOS / WSL2 — panel already running in fixture mode"
        code={`# 1. edit your theme source
$EDITOR web/css/src/themes/mytheme.css

# 2. rebundle into the panel
pnpm --filter @hestiacp/panel theme:build

# 3. refresh http://localhost:3000 (hard-refresh if CSS is cached)

# 4. before committing: drift check must be clean
pnpm --filter @hestiacp/panel theme:check`}
      />
      <P>
        Select your theme for the fixture admin account (user edit page → theme), or set it as the
        account default while developing so every page — login included — renders with it. Check
        login, the users list, a user edit form, and a narrow (390px) viewport before calling a
        theme done; tables and the top bar are where themes usually break.
      </P>

      <H2 id="variables">The variables that matter</H2>
      <P>
        Override layers only set what they change; anything unset falls back to{" "}
        <C>default.css</C>. The groups, from the default theme:
      </P>
      <Table
        head={["Group", "Variables", "Notes"]}
        rows={[
          ["Text", <C key="v">--color-text, --color-text-link, --color-text-link-hover, --color-text-heading, --color-background</C>, "Keep text ≥4.5:1 against --color-background; links are body text, not decoration."],
          ["Top bar", <C key="v">--top-bar-background, --top-bar-box-shadow, --top-bar-border-bottom</C>, "Background accepts a gradient — this is where brand identity mostly lives."],
          ["Icons", <C key="v">--icon-color-teal/purple/maroon/red/green/orange/blue/lightblue</C>, "Section icons across the panel; keep them distinguishable, not just on-brand."],
          ["Alerts", <C key="v">--alert-info-color, --alert-danger-color, --alert-success-color, --alert-border-color</C>, "Danger must stay obviously danger in every brand."],
          ["Charts", <C key="v">--chart-label-color, --chart-grid-color, --chart-line-1/2/3-color</C>, "Usage graphs; line colors default to icon colors."],
          ["Type & shape", <C key="v">--font-family, --font-family-monospace, --border-radius-base</C>, "Default is Exo/Inconsolata. Custom fonts must ship as webfonts the bundler copies."],
        ]}
      />
      <P>
        Beyond variables, override layers can restyle components directly (the dark theme does) —
        but prefer variables: component overrides are the first thing to drift when upstream markup
        changes.
      </P>

      <H2 id="brand">Going full brand: the WebHosting.coop theme</H2>
      <P>
        The WHC theme shows the deep end. Its source values come from{" "}
        <A href="/whc-theme">whc-theme</A> tokens (blues <C>#0c719e</C>/<C>#083f59</C>/
        <C>#003c5a</C>, copper <C>#f58220</C>, background <C>#f8f7f4</C>, Raleway), mapped onto
        every Hestia variable in <C>webhostingcoop.css</C> — and because the panel is Next.js, it
        goes further than CSS: the panel depends on{" "}
        <C>@webhostingcoop/whc-theme</C> for presets and the ThemeChooser, WHC logo and branding
        in the top bar and login, and buttons/cards/tables/forms styled to the WHC design system.
        Existing themes stay selectable alongside it.
      </P>
      <UL>
        <li><strong>Logo:</strong> replace the panel logo asset the bundler copies; keep the intrinsic aspect ratio or it will clip against neighbouring top-bar elements.</li>
        <li><strong>Fonts:</strong> add webfont files where the theme build copies them from, then point <C>--font-family</C> at the family name.</li>
        <li><strong>Chooser/presets:</strong> a React-level addition (whc-theme ThemeProvider/ThemeChooser in the top bar), persisted per browser — separate from the per-account Hestia theme selection.</li>
        <li><strong>Default theme:</strong> making your theme the install default is a product decision — flag it in the PR, don&apos;t slip it in with the CSS.</li>
      </UL>

      <H2 id="troubleshooting">Troubleshooting</H2>
      <UL>
        <li><strong>Theme doesn&apos;t appear:</strong> the source file must end in <C>.css</C> under <C>web/css/src/themes/</C> and you must re-run <C>theme:build</C> — the panel serves the committed bundle, not the source.</li>
        <li><strong>Changes don&apos;t show:</strong> hard-refresh; bundled CSS is cacheable. Confirm the bundle timestamp/content actually changed after <C>theme:build</C>.</li>
        <li><strong><C>theme:check</C> fails in CI:</strong> committed bundles are stale. Run <C>theme:build</C> and commit the regenerated <C>public/hestia/themes/</C> files with your source change.</li>
        <li><strong>White-on-white text:</strong> a variable you didn&apos;t set inherited a light default on your dark background (legend/label colors are the usual suspects). Audit every group in the table above.</li>
        <li><strong>Login page unthemed:</strong> login renders before account theme selection in some flows — check the default theme path, not just the logged-in pages.</li>
      </UL>

      <PrevNext prev={["/hestia", "Run HestiaNG locally"]} next={["/hestia/machine", "HestiaNG on a machine"]} />
    </>
  );
}
