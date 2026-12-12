import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, OL, OsBlock, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Toolchain & repo map" };

export default function GettingStartedPage() {
  return (
    <>
      <PageTitle
        kicker="Start here"
        lede="One toolchain for every WebHosting.coop repo: Git, Node 24 (via a version manager so the version is reproducible), and pnpm 12.29.0 via Corepack. Install it once, then every site page in these docs starts at git clone."
      >
        Toolchain &amp; repo map
      </PageTitle>

      <H2 id="versions">Pinned versions</H2>
      <Table
        head={["Tool", "Version", "Where it is pinned"]}
        rows={[
          ["Node.js", "24 (LTS line)", "CI workflows (node-version: 24); engines in package.json"],
          ["pnpm", "12.29.0", <span key="p"><C>packageManager</C> in each repo&apos;s package.json</span>],
          ["Next.js", "15.5.x (15.5.29 where audit-updated)", "package.json per site"],
          ["React", "19.x", "package.json per site"],
          ["Tailwind CSS", "4.1.18", "package.json per site"],
          ["@webhostingcoop/whc-theme", "^0.1.4", "package.json per consumer"],
        ]}
      />
      <P>
        Do not use npm or yarn in these repos. The lockfile is <C>pnpm-lock.yaml</C>, CI installs with{" "}
        <C>pnpm install --frozen-lockfile</C>, and a stray <C>package-lock.json</C> will be rejected in
        review.
      </P>

      <H2 id="git">1. Git</H2>
      <OsBlock os="Linux" verified>
        <Code label="Debian / Ubuntu" code={`sudo apt update && sudo apt install -y git
git --version`} />
        <P>Fedora: <C>sudo dnf install git</C>. Arch: <C>sudo pacman -S git</C>.</P>
      </OsBlock>
      <OsBlock os="macOS">
        <Code label="macOS — Xcode Command Line Tools, or Homebrew" code={`xcode-select --install
# or: brew install git
git --version`} />
      </OsBlock>
      <OsBlock os="Windows">
        <P>
          Install <A href="https://git-scm.com/download/win">Git for Windows</A> (accept the defaults;
          keep &ldquo;Git from the command line&rdquo; enabled), then use <strong>PowerShell</strong>{" "}
          or Git Bash for every command in these docs. Line endings: accept the installer&apos;s
          recommended <C>core.autocrlf</C> setting; the repos are LF-native and Git will handle it.
        </P>
        <Code label="PowerShell" code={`git --version`} />
      </OsBlock>
      <P>Then tell Git who you are (used for commit authorship):</P>
      <Code code={`git config --global user.name "Your Name"
git config --global user.email "you@example.com"`} />

      <H2 id="node">2. Node 24 via a version manager</H2>
      <P>
        A version manager keeps Node 24 beside any other Node you need and makes &ldquo;works on my
        machine&rdquo; mean the same version everywhere. fnm is the cross-platform recommendation;
        nvm (Linux/macOS) and nvm-windows are equally fine — pick one, not several.
      </P>
      <OsBlock os="Linux" verified>
        <Code
          label="Linux — fnm"
          code={`curl -fsSL https://fnm.vercel.app/install | bash
# restart your shell, then:
fnm install 24
fnm default 24
node --version   # v24.x`}
        />
        <P>
          Prefer nvm? <C>curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash</C>,
          restart the shell, then <C>nvm install 24 &amp;&amp; nvm alias default 24</C>.
        </P>
      </OsBlock>
      <OsBlock os="macOS">
        <Code
          label="macOS — fnm via Homebrew"
          code={`brew install fnm
# add to ~/.zshrc:  eval "$(fnm env --use-on-cd --shell zsh)"
fnm install 24
fnm default 24
node --version   # v24.x`}
        />
        <P>
          Prefer nvm? Install it with the same curl script as Linux (it supports zsh), then{" "}
          <C>nvm install 24</C>.
        </P>
      </OsBlock>
      <OsBlock os="Windows">
        <Code
          label="PowerShell — fnm via winget"
          code={`winget install Schniz.fnm
# restart PowerShell, add to your profile:  fnm env --use-on-cd | Out-String | Invoke-Expression
fnm install 24
fnm default 24
node --version   # v24.x`}
        />
        <P>
          Prefer nvm-windows? Install{" "}
          <A href="https://github.com/coreybutler/nvm-windows/releases">nvm-windows</A>, then{" "}
          <C>nvm install 24</C> and <C>nvm use 24</C> (note: nvm-windows has no <C>default</C> alias;
          the last <C>use</C> sticks).
        </P>
      </OsBlock>

      <H2 id="pnpm">3. pnpm 12.29.0 via Corepack</H2>
      <P>
        Node ships Corepack, which reads each repo&apos;s <C>packageManager</C> field and runs exactly
        that pnpm. Enable it once and prepare the pinned version so the first install does not pause to
        download it:
      </P>
      <Code
        label="All operating systems"
        code={`corepack enable
corepack prepare pnpm@12.29.0 --activate
pnpm --version   # 12.29.0`}
      />
      <Callout title="No corepack command?">
        Some Node builds strip Corepack. Install the same pnpm directly instead:{" "}
        <C>npm install --global pnpm@12.29.0</C>. Either way, <C>pnpm --version</C> inside a repo must
        print 12.29.0; if it prints something else, you are not running the pinned version — see{" "}
        <A href="/troubleshooting#pnpm-version">troubleshooting</A>.
      </Callout>

      <H2 id="repos">Repo map</H2>
      <Table
        head={["Repo", "What it is", "Docs"]}
        rows={[
          [<C key="r">whc-theme</C>, "Shared theme package (@webhostingcoop/whc-theme) at the repo root + apps/example specimen site. Published to npm via OIDC on v* tags.", <A key="d" href="/whc-theme">Local development</A>],
          [<C key="r">webhosting.coop</C>, "Main marketing site, static Next.js export. Currently previewing at preview2027.webhosting.coop; cutover to webhosting.coop is pending approval.", <A key="d" href="/sites/webhosting-coop">Dev environment</A>],
          [<C key="r">blog</C>, "Tech blog (blog.webhosting.coop), Next.js + Contentlayer2 MDX, static export to GitHub Pages.", <A key="d" href="/sites/blog">Dev environment</A>],
          [<C key="r">dev</C>, "This documentation site (dev.webhosting.coop), static export to GitHub Pages. Also hosts the Townhall Compose stack under townhall/.", <A key="d" href="/sites/dev">Dev environment</A>],
          [<C key="r">townhall</C>, "Member governance app: pnpm monorepo, apps/townhall (Next.js), LegitBlock ledger + forum packages, LDAP auth. Stateful — not a static export.", <A key="d" href="/townhall">Docker Compose</A>],
        ]}
      />
      <P>
        Clone the repos you need side by side in one parent directory — the Townhall Compose stack
        expects <C>dev/</C> and <C>townhall/</C> to be siblings:
      </P>
      <Code
        code={`mkdir -p ~/whc && cd ~/whc
git clone https://github.com/WebHostingCoopTeam/whc-theme.git
git clone https://github.com/WebHostingCoopTeam/webhosting.coop.git
git clone https://github.com/WebHostingCoopTeam/blog.git
git clone https://github.com/WebHostingCoopTeam/dev.git
git clone https://github.com/WebHostingCoopTeam/townhall.git`}
      />
      <P>
        On Windows, clone under a short path without spaces (for example <C>C:\whc</C>) — deep{" "}
        <C>node_modules</C> paths plus a long home directory can hit Windows path limits during
        installs.
      </P>

      <H2 id="workflow">The contribution loop</H2>
      <OL>
        <li>Branch from the repo&apos;s default branch: <C>git checkout -b feat/short-name</C>.</li>
        <li><C>pnpm install</C>, make the change, run the site&apos;s build (and tests/verify where they exist).</li>
        <li>Commit with a signed-off, conventional message: <C>git commit -s -m "feat(scope): what changed"</C>.</li>
        <li>Push the branch and open a pull request. Merges are a maintainer tap — do not merge your own PR without one.</li>
        <li>Static sites deploy from their default branch via GitHub Pages; merging is deploying.</li>
      </OL>
      <H3>Dependency hygiene</H3>
      <UL>
        <li><C>pnpm audit</C> before opening a PR that touches dependencies; fix within semver first, use a <C>pnpm-workspace.yaml</C> override for transitive vulnerabilities, and flag any major bump in the PR description.</li>
        <li>Commit <C>pnpm-lock.yaml</C> with every dependency change — CI installs frozen and will fail otherwise.</li>
        <li>Never hand-edit the lockfile.</li>
      </UL>

      <PrevNext prev={["/", "Overview"]} next={["/whc-theme", "whc-theme local development"]} />
    </>
  );
}
