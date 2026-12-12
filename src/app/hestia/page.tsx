import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, OsBlock, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "HestiaNG panel locally" };

export default function HestiaPage() {
  return (
    <>
      <PageTitle
        kicker="HestiaNG"
        lede="HestiaNG is the WebHosting.coop fork of HestiaCP, converting the PHP control panel to a Next.js app (apps/panel, Next 16) over the real v-* command layer. You do not need a Hestia server to work on it — or to theme it: the panel runs against test fixtures that stand in for the command layer."
      >
        Run HestiaNG locally
      </PageTitle>

      <Callout title="Fixture mode is the theming path">
        For theme and UI work, run the panel in <strong>fixture mode</strong>:{" "}
        <C>HESTIA_BIN</C> points at the test doubles in{" "}
        <C>packages/hestiacp_lib/test/fixtures/bin</C> instead of a real{" "}
        <C>/usr/local/hestia/bin</C>. Login, users, packages, and edits all work against fixture
        data, nothing touches a real server, and every command the panel would run is logged so
        you can prove an edit end to end.
      </Callout>

      <H2 id="prereqs">Prerequisites</H2>
      <P>
        Same toolchain as the WHC sites (<A href="/getting-started">toolchain guide</A>): Git,
        Node 24, and pnpm via Corepack. The hestiacp repo is a pnpm workspace (
        <C>apps/*</C> + <C>packages/*</C>); the panel is <C>@hestiacp/panel</C> and the command
        client library is <C>@hestiacp/lib</C>.
      </P>
      <OsBlock os="Linux" verified>
        <Code
          label="Linux"
          code={`git --version
node --version          # v24.x
corepack enable
corepack prepare pnpm@12.29.0 --activate
pnpm --version`}
        />
      </OsBlock>
      <OsBlock os="macOS">
        <P>
          Install Git and Node 24 (fnm or nvm), then <C>corepack enable</C>. Fixture mode is
          shell scripts and Node only, so it should work unchanged — unverified on real hardware.
        </P>
      </OsBlock>
      <OsBlock os="Windows">
        <P>
          Use WSL2 with a Linux distribution and follow the Linux steps inside it. The fixture{" "}
          <C>v-*</C> doubles are Unix shell scripts; native Windows shells are not a supported
          path for panel development.
        </P>
      </OsBlock>

      <H2 id="run">Clone and run in fixture mode</H2>
      <Code
        label="Linux / macOS / WSL2 — from the repo root"
        code={`git clone https://github.com/HestiaNG/hestiacp.git
cd hestiacp
pnpm install --filter @hestiacp/panel --filter @hestiacp/lib
HESTIA_BIN="$PWD/packages/hestiacp_lib/test/fixtures/bin" \\
  HESTIA_USE_SUDO=0 \\
  pnpm --filter @hestiacp/panel dev
# open http://localhost:3000`}
      />
      <P>
        Log in as <C>admin</C> with the fixture password documented in{" "}
        <C>apps/panel/README.md</C> (<C>spike-fixture-secret</C> — a test-double credential, valid
        only against the fixtures, never a real server). Saving a change on a user page appends
        the <C>v-*</C> invocation it would have run to <C>/tmp/hestiang-fixture-calls.log</C>.
      </P>
      <Table
        head={["Variable", "Fixture mode", "Real install"]}
        rows={[
          [<C key="v">HESTIA_BIN</C>, <C key="f">$PWD/packages/hestiacp_lib/test/fixtures/bin</C>, "unset → /usr/local/hestia/bin"],
          [<C key="v">HESTIA_USE_SUDO</C>, <C key="f">0</C>, "unset → commands run through sudo, as the PHP panel does"],
        ]}
      />

      <H2 id="real">Against a real Hestia install</H2>
      <P>
        On a machine with HestiaCP installed, omit both variables and the panel talks to the real
        command layer at <C>/usr/local/hestia/bin</C> through <C>sudo</C>, exactly like the PHP
        panel. Only do this on a throwaway VM: edits are real account changes. For theming, stay
        in fixture mode — the rendered pages are the same.
      </P>

      <H2 id="verify">Verify your checkout</H2>
      <Code
        label="Linux / macOS / WSL2"
        code={`pnpm --filter @hestiacp/lib test        # client + session store, against fixtures
pnpm --filter @hestiacp/lib typecheck
pnpm --filter @hestiacp/panel typecheck
pnpm --filter @hestiacp/panel build     # production build is the gate`}
      />

      <H2 id="layout">Where things live</H2>
      <UL>
        <li><C>apps/panel/</C> — the Next.js panel (App Router, server sessions, CSRF on mutating forms).</li>
        <li><C>packages/hestiacp_lib/</C> — <C>@hestiacp/lib</C>, the typed client over the <C>v-*</C> commands, plus the fixtures.</li>
        <li><C>web/css/src/themes/</C> — theme sources (<C>default</C>, <C>dark</C>, <C>flat</C>, <C>vestia</C>, …). This is where theming starts.</li>
        <li><C>apps/panel/public/hestia/themes/</C> — committed, bundled theme CSS the panel actually serves.</li>
        <li><C>bin/</C>, <C>func/</C>, <C>web/</C> — the upstream Hestia shell/PHP layer, kept in sync with upstream.</li>
      </UL>
      <P>
        Next: <A href="/hestia/theming">theme the panel</A> — variables, the build step, and the
        edit-reload loop. A copyable starting point lives in{" "}
        <A href="https://github.com/HestiaNG/hestia-ng-theme-example">HestiaNG/hestia-ng-theme-example</A>.
      </P>

      <PrevNext prev={["/townhall", "Townhall Docker Compose"]} next={["/hestia/theming", "Theming HestiaNG"]} />
    </>
  );
}
