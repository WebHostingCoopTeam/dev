import type { Metadata } from "next";
import { A, C, Callout, Code, H2, OL, P, PageTitle, PrevNext, UL } from "@/components/docs";

export const metadata: Metadata = { title: "Publishing & consuming whc-theme" };

export default function PublishingPage() {
  return (
    <>
      <PageTitle
        kicker="whc-theme"
        lede="Releases are automated: bump the version, tag vX.Y.Z, push the tag, and GitHub Actions publishes to npm via OIDC trusted publishing — no npm token secret anywhere. Consumers pin the npm release with semver and bump deliberately."
      >
        Publishing &amp; consuming
      </PageTitle>

      <H2 id="consume">Consuming the package</H2>
      <Code
        label="package.json"
        code={`{
  "dependencies": {
    "@webhostingcoop/whc-theme": "^0.1.4"
  }
}`}
      />
      <Code label="Install" code={`pnpm install`} />
      <P>
        Then one CSS import in your global stylesheet (it pulls in Tailwind and the tokens — do not
        also <C>@import &quot;tailwindcss&quot;</C>), plus the layout wiring from the{" "}
        <A href="/whc-theme/architecture#chrome">architecture page</A>. Non-Tailwind consumers import{" "}
        <C>base.css</C> or <C>tokens.css</C> + <C>components.css</C> instead. A git pin (
        <C>github:WebHostingCoopTeam/whc-theme#&lt;full-commit-sha&gt;</C>) also works with no path
        fragment because the package is the repo root, but prefer the npm semver pin.
      </P>
      <Callout title="Bumping is a deliberate, per-consumer step">
        A new whc-theme release changes nothing on live sites until each consumer bumps its pin,
        reinstalls, rebuilds, and merges. When you ship a chrome change (for example the Dev link in
        0.1.4), say so in the release PR and list the consumers that still need the bump:
        webhosting.coop, blog, townhall, dev.
      </Callout>

      <H2 id="publish">Publishing a release (maintainer)</H2>
      <P>
        One-time setup is already done: on npmjs.com, the package&apos;s trusted publisher is GitHub
        Actions, organization <C>WebHostingCoopTeam</C>, repository <C>whc-theme</C>, workflow{" "}
        <C>publish.yml</C>, with direct <C>npm publish</C> explicitly allowed. The workflow only runs on{" "}
        <C>v*</C> tags (or manual dispatch) and cannot publish without that grant.
      </P>
      <OL>
        <li>Land the change on a branch; run <C>pnpm build</C> and <C>npm pack --dry-run</C> locally.</li>
        <li>Bump <C>version</C> in the root <C>package.json</C> (patch for fixes/chrome additions, minor for new tokens/entries, major for token renames) and update the version assertion in <C>test/theme.test.mjs</C> and the README&apos;s current-version note.</li>
        <li>Commit, open the PR, and tag the release commit:</li>
      </OL>
      <Code
        code={`git tag vX.Y.Z
git push origin vX.Y.Z`}
      />
      <P>The workflow then:</P>
      <UL>
        <li>verifies the tag matches <C>package.json</C> version,</li>
        <li>asserts npm ≥ 11.5.1 (Node 24) for trusted publishing,</li>
        <li>runs <C>pnpm install --frozen-lockfile</C> and <C>pnpm build</C> (tests + example build), with pnpm read from <C>packageManager</C>,</li>
        <li>publishes from the repo root with <C>npm publish --access public</C>; provenance is automatic under trusted publishing.</li>
      </UL>
      <Callout title="Frozen-lockfile failures publish nothing" tone="warn">
        If <C>package.json</C> specifiers and <C>pnpm-lock.yaml</C> disagree (easy after{" "}
        <C>pnpm update</C> bumps a specifier), the publish run fails before anything reaches npm. Fix
        the mismatch, commit, and move the tag to the fixed commit — a failed run has published
        nothing, so re-tagging the same version is safe. A successful publish is immutable: never
        re-tag a version that reached npm; cut the next patch instead.
      </Callout>
      <P>
        Note the established order: the tag is pushed on the release branch head so consumers can pin
        the new version while the PR awaits its merge tap. Merging the PR afterwards keeps{" "}
        <C>main</C> equal to what was published.
      </P>

      <H2 id="audit">Audit before you release</H2>
      <Code code={`pnpm audit`} />
      <P>
        The example app is the only place Next.js enters this repo, so audit findings are almost always
        example-only — but they still gate the publish workflow&apos;s install. Fix within semver
        first, override transitive vulnerabilities in <C>pnpm-workspace.yaml</C> (for example{" "}
        <C>&quot;next&gt;postcss&quot;</C>), and flag majors in the PR.
      </P>

      <PrevNext prev={["/whc-theme/architecture", "Presets, chooser & chrome"]} next={["/sites/webhosting-coop", "webhosting.coop dev environment"]} />
    </>
  );
}
