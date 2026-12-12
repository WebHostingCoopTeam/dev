import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, OsBlock, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Townhall Docker Compose (Linux)" };

export default function TownhallPage() {
  return (
    <>
      <PageTitle
        kicker="Townhall"
        lede="Townhall is the member-governance app — LegitBlock ledger, voting, forum, LDAP auth — and the one WHC property that is not a static site. The supported local stack is Docker Compose on Linux: one app service, file-backed stores on a volume, the app's embedded mock LDAP directory by default, and an optional OpenLDAP profile for exercising real LDAP auth."
      >
        Townhall on Docker Compose
      </PageTitle>

      <Callout title="Linux only, and honest about what is stubbed">
        This stack is documented and supported on <strong>Linux</strong> only. Auth defaults to
        Townhall&apos;s <strong>embedded mock LDAP directory</strong> — real app code (
        <C>MOCK_LDAP_USERS</C> in <C>legitblock-utils</C>), demo personas, not a production directory.
        The optional OpenLDAP profile and its LDIF seed are <strong>unverified</strong> against a live
        daemon. There is no database service because the app has none: LegitBlock and the forum are
        JSON file stores.
      </Callout>

      <H2 id="architecture">What runs</H2>
      <Table
        head={["Service", "What it is", "Port"]}
        rows={[
          [<C key="s">townhall</C>, "apps/townhall (Next.js 15.5) built from the sibling townhall clone; pnpm monorepo with @legitblock/legitblock-utils, @townhall/forum-core, @townhall/types.", "3000 (TOWNHALL_PORT)"],
          [<C key="s">ldap</C>, "Optional profile only: osixia/openldap seeded with the demo personas. Off by default.", "127.0.0.1:389"],
          [<C key="s">townhall-data</C>, "Named volume at /data: legitblock/ (blockchain.json, proposals.json) and forum/ (forum.json).", "—"],
        ]}
      />
      <P>
        The compose file, Dockerfile, <C>.env.example</C>, and LDAP seed live in this repo under{" "}
        <C>townhall/</C> — the app source stays in the townhall repo. The build context is the parent
        directory of the two clones, so they must be siblings:
      </P>
      <Code
        label="Expected layout"
        code={`~/whc/
  dev/        # this repo — stack in dev/townhall/
  townhall/   # WebHostingCoopTeam/townhall clone`}
      />

      <H2 id="run">Run it</H2>
      <OsBlock os="Linux" verified>
        <P>
          Prerequisites: Docker Engine with the Compose plugin (<C>docker compose version</C>), plus
          Git. Node/pnpm are only needed inside the image.
        </P>
        <Code
          label="Linux"
          code={`mkdir -p ~/whc && cd ~/whc
git clone https://github.com/WebHostingCoopTeam/dev.git
git clone https://github.com/WebHostingCoopTeam/townhall.git
cd dev/townhall
cp .env.example .env
docker compose up --build
# open http://localhost:3000`}
        />
      </OsBlock>
      <P>
        First boot builds the image (pnpm frozen-lockfile install + <C>next build</C>), then the app
        auto-seeds on first request (below). Subsequent starts: <C>docker compose up</C>. Stop with{" "}
        <C>Ctrl+C</C> / <C>docker compose down</C> — the data volume survives.
      </P>

      <H2 id="auth">Log in: mock directory personas</H2>
      <P>
        With <C>LDAP_URL</C> unset, <C>LDAPAuthProvider</C> uses the embedded mock directory. All demo
        accounts share the demo password <C>password123</C>:
      </P>
      <Table
        head={["Username", "Persona", "Role"]}
        rows={[
          [<C key="u">alice</C>, "Alice Walker — Board President / Worker-Owner", "chair"],
          [<C key="u">bob</C>, "Bob Chen — Corporate Secretary", "officer"],
          [<C key="u">carol</C>, "Carol Martinez — CFO / Treasurer", "officer"],
          [<C key="u">david</C>, "David Kim — Voting Member / Shareholder", "member"],
          [<C key="u">elena</C>, "Elena Rostova — Worker Member / Operations Lead", "member"],
          [<C key="u">admin</C>, "System Administrator", "admin"],
        ]}
      />
      <P>
        Login issues a signed JWT (24h) in the <C>legitblock_token</C> cookie / Bearer header. Known
        gap, stated plainly: the JWT signing secret is currently a hardcoded default in{" "}
        <C>legitblock-utils</C> with no environment override — fine for local development, and a
        must-fix before any real deployment. Do not expose this stack beyond localhost.
      </P>

      <H2 id="seed">Seed &amp; reset</H2>
      <H3>What seeds itself</H3>
      <UL>
        <li><strong>Ledger:</strong> on first request against an empty data dir, the app initializes the genesis block (Web Hosting Cooperative, platform-coop template, five founding members), ratifies the founding charter proposal with all five votes, and creates one active amendment proposal with two pre-seeded votes.</li>
        <li><strong>Forum:</strong> <C>ForumStore</C> seeds starter discussions (help Q&amp;A, proposal ideas, general) on first use. Forum threads can be promoted to formal LegitBlock proposals from the UI.</li>
        <li><strong>Directory:</strong> mock personas above; nothing to seed.</li>
      </UL>
      <H3>Reset to a clean slate</H3>
      <Code
        label="Linux — destroys local ledger/forum/LDAP data"
        code={`docker compose down -v     # removes townhall-data (and ldap volumes)
docker compose up --build  # reseeds genesis + forum on first request`}
      />
      <P>
        To reset only the app data while keeping a seeded LDAP directory, remove just the one volume:{" "}
        <C>docker compose down &amp;&amp; docker volume rm townhall_townhall-data</C> (volume name is
        prefixed with the compose project name).
      </P>

      <H2 id="env">Configuration</H2>
      <P>
        Copy <C>townhall/.env.example</C> to <C>townhall/.env</C>. Every variable the app actually
        reads:
      </P>
      <Table
        head={["Variable", "Default in this stack", "Meaning"]}
        rows={[
          [<C key="v">TOWNHALL_PORT</C>, "3000", "Host port for the app (container port is always 3000)."],
          [<C key="v">LDAP_URL</C>, "empty = mock directory", "Real LDAP endpoint, e.g. ldap://ldap:389 for the bundled profile. Setting it switches auth to real LDAP (ldapts: service bind → user search → user bind → JWT)."],
          [<C key="v">LDAP_BASE_DN</C>, <C key="d">dc=townhall,dc=coop</C>, "Base DN for member lookups; search filter matches inetOrgPerson by uid or mail."],
          [<C key="v">LDAP_BIND_DN</C>, "empty", "Optional service-account DN for searching users."],
          [<C key="v">LDAP_BIND_PASSWORD</C>, "empty", "Service-account password."],
          [<C key="v">LEGITBLOCK_DATA_DIR</C>, <C key="d">/data/legitblock</C>, "Ledger JSON directory (compose volume). App default outside Docker: ./data/legitblock."],
          [<C key="v">FORUM_DATA_DIR</C>, <C key="d">/data/forum</C>, "Forum JSON directory (compose volume). App default: ./data/forum."],
        ]}
      />

      <H2 id="ldap">Optional: real LDAP profile</H2>
      <P>
        To exercise the real <C>ldapts</C> auth path instead of the mock, uncomment the{" "}
        <C>LDAP_*</C> lines in <C>.env</C> (pointing at <C>ldap://ldap:389</C>, bind as{" "}
        <C>cn=admin,dc=townhall,dc=coop</C>) and start with the profile:
      </P>
      <Code
        label="Linux"
        code={`docker compose --profile ldap up --build`}
      />
      <UL>
        <li>The OpenLDAP service seeds <C>townhall/ldap/seed.ldif</C>: the same five personas under <C>ou=members,dc=townhall,dc=coop</C> (inetOrgPerson, uid/cn/mail/title) plus board/officers/members groups — same demo password, local use only.</li>
        <li>Role mapping reads <C>memberOf</C> groups: admin → admin, board/chair → chair, officer → officer, otherwise member.</li>
        <li><strong>Unverified:</strong> seed application and <C>memberOf</C> overlay behaviour have not been confirmed against a live daemon. If logins work but roles all come back &ldquo;member&rdquo;, the overlay is the first suspect. Corrections and confirmations welcome — update this page when you verify it.</li>
        <li>For a real organizational directory (OpenLDAP/AD/FreeIPA), skip the profile and point <C>LDAP_URL</C>/<C>LDAP_BASE_DN</C>/bind credentials at it; expected attributes are cn/uid, mail, title, memberOf. See <C>docs/LDAP_SETUP.md</C> in the townhall repo.</li>
      </UL>

      <H2 id="without-docker">Without Docker (app only)</H2>
      <P>
        For app-code work, the monorepo runs directly — you lose the volume/reset conveniences, and
        data lands in <C>apps/townhall/data/</C>:
      </P>
      <Code
        label="Linux / macOS shell"
        code={`cd ~/whc/townhall
pnpm install
pnpm dev          # root alias: apps/townhall on http://localhost:3000
pnpm test         # legitblock-utils + forum-core + app e2e workflow
pnpm build        # pnpm -r build`}
      />
      <P>
        More on the app itself: <C>README.md</C> and <C>docs/</C> (architecture, governance workflow,
        LDAP setup) in the{" "}
        <A href="https://github.com/WebHostingCoopTeam/townhall">townhall repo</A>.
      </P>

      <PrevNext prev={["/sites/whc-theme-example", "whc-theme example"]} next={["/troubleshooting", "Troubleshooting"]} />
    </>
  );
}
