import type { Metadata } from "next";
import { A, C, Callout, Code, H2, H3, OL, P, PageTitle, PrevNext, Table, UL } from "@/components/docs";

export const metadata: Metadata = { title: "HestiaNG on a machine" };

export default function HestiaMachinePage() {
  return (
    <>
      <PageTitle
        kicker="HestiaNG"
        lede="Putting HestiaNG on a real machine is two installs, not one: first a stock HestiaCP install (the upstream installer provides the web/mail/DNS/database stack and the v-* command layer), then the Next.js panel from HestiaNG/hestiacp deployed alongside it and flipped in front of the PHP panel with one nginx server block. The PHP tree is never modified, so rollback is restoring that block."
      >
        HestiaNG on a machine
      </PageTitle>

      <Callout title="Untested on hardware — read this first" tone="warn">
        This runbook is assembled from the source in{" "}
        <A href="https://github.com/HestiaNG/hestiacp">HestiaNG/hestiacp</A> (
        <C>install/</C>, <C>apps/panel/deploy/</C>, <C>apps/panel/docs/cutover.md</C>) and the
        in-repo docs. Every command, flag, and path below was checked against that source, but
        the full sequence has <strong>not yet been run end to end on a fresh machine</strong> for
        this page. Treat the first run as a test-box exercise: use a throwaway VM/VPS, keep the
        PHP panel reachable until the checklist in <A href="#verify">Verify</A> passes, and expect
        to correct this page from what the machine actually does.
      </Callout>

      <H2 id="decide">Decide these first</H2>
      <P>
        The installer is destructive to a non-fresh OS and reboots the machine, so the inputs
        below need answers before anyone logs in. None of them have safe defaults we should guess:
      </P>
      <Table
        head={["Input", "Why it matters"]}
        rows={[
          ["OS and version", "Only Debian 12/13 and Ubuntu 22.04/24.04/26.04 LTS (64-bit) are supported; anything else aborts in the installer wrapper."],
          ["Hostname (FQDN) and domain", "Baked into the install (--hostname), the panel URL, the host TLS certificate, and mail identity. Changing it later is a migration, not a rename."],
          ["Access method", "Root SSH (or a sudo user who can become root) — the installer refuses to run as a non-root user. Key or password, and from which IPs, decides the firewall posture."],
          ["Public IP and DNS control", "The hostname needs an A/AAAA record pointing at the machine before Let's Encrypt and mail checks can pass; DNS delegation decides whether Hestia's BIND is authoritative or records live elsewhere."],
          ["Fresh install or existing Hestia", "This page assumes fresh. An existing Hestia box skips to the panel deploy (step 3) but needs its own backup and version check first."],
          ["Branded portal domain", "Whether this machine is the normal Hestia (default theme stays) or the WebHosting.coop branded portal (WHC theme selected) — see Themes."],
          ["Feature profile", "Mail, DNS, ClamAV/SpamAssassin, MultiPHP, quota, web terminal: each is an installer flag and changes RAM needs and open ports."],
        ]}
      />

      <H2 id="requirements">Machine and OS requirements</H2>
      <P>
        From <C>docs/docs/introduction/getting-started.md</C> and the OS gate in{" "}
        <C>install/hst-install.sh</C> (which accepts exactly{" "}
        <C>12|13|22.04|24.04|26.04</C>):
      </P>
      <Table
        head={["", "Minimum", "Recommended"]}
        rows={[
          ["CPU", "1 core, 64-bit (AMD64/x86_64 or ARM64/aarch64; no 32-bit, no ARM7)", "4 cores"],
          ["Memory", "1 GB without SpamAssassin and ClamAV", "4 GB (the test-box script asks ≥2 vCPU / 4 GB / 30 GB)"],
          ["Disk", "10 GB HDD", "40 GB SSD"],
          ["OS", "Debian 12 or 13; Ubuntu 22.04, 24.04, or 26.04 LTS — fresh install", "Latest Debian or latest Ubuntu LTS"],
          ["Virtualization", "KVM or LXC preferred; OpenVZ 7 or lower can break DNS/firewall", "KVM VPS or bare metal"],
        ]}
      />
      <UL>
        <li>
          <strong>Fresh OS, root access.</strong> Hestia must be installed on top of a fresh
          operating system. The wrapper also refuses to proceed if an <C>admin</C> user or group
          already exists (unless run with <C>--force</C>).
        </li>
        <li>
          <strong>Hostname:</strong> a valid FQDN such as <C>host.domain.tld</C> (RFC 1178; the
          installer validates it and prompts if unset). Set it before installing and make sure it
          resolves to the machine's public IP — the installer compares the two and the host
          certificate flow depends on it.
        </li>
        <li>
          <strong>IPv6-only</strong> machines need NAT64/DNS64 or the installer stops (several
          components download from GitHub). A public IPv4 address avoids the whole question.
        </li>
        <li>
          <strong>Outbound internet</strong> during install: apt repositories, NodeSource (Node
          24), and GitHub downloads.
        </li>
      </UL>

      <H3 id="ports">Ports and firewall</H3>
      <P>
        Hestia manages its own iptables ruleset (default rules in{" "}
        <C>install/common/firewall/rules.conf</C>). If the provider also has a cloud firewall,
        open the same set there — the cloud layer is the one people forget. Only open what the
        chosen feature profile installs:
      </P>
      <Table
        head={["Port(s)", "Service", "Notes"]}
        rows={[
          [<C key="p">22/tcp</C>, "SSH", "Restrict to admin IPs at the cloud firewall if you can."],
          [<C key="p">80, 443/tcp</C>, "Web (nginx proxy; Apache behind on 8080/8443 if installed)", "Let's Encrypt HTTP validation needs 80 reachable."],
          [<C key="p">8083/tcp</C>, "Hestia panel (PHP first, Next.js after the flip)", "Changeable with --port at install time; the panel backend itself binds 127.0.0.1:8093 and is never public."],
          [<C key="p">53/tcp+udp</C>, "DNS (BIND)", "Only if this machine is authoritative for zones."],
          [<C key="p">25, 465, 587/tcp</C>, "SMTP / submission", "Outbound 25 is blocked by many providers — check before promising mail."],
          [<C key="p">143, 993 / 110, 995/tcp</C>, "IMAP / POP3 (+ TLS variants)", "Only with the mail stack."],
          [<C key="p">21, 12000-12100/tcp</C>, "FTP (vsftpd) + passive range", "Only if FTP is installed."],
        ]}
      />
      <P>
        After install, manage rules through Hestia (Server → Firewall, or{" "}
        <C>v-add-firewall-rule</C>): Hestia rewrites iptables on update, so hand-added rules
        disappear unless they go through Hestia or its <C>custom.sh</C> hook (
        <C>docs/docs/server-administration/firewall.md</C>).
      </P>

      <H2 id="install">Step 1 — install stock HestiaCP</H2>
      <P>
        Note what the wrapper actually does (<C>install/hst-install.sh</C>): it detects the OS,
        then downloads and runs the OS-specific installer from{" "}
        <strong>upstream hestiacp/hestiacp</strong> (<C>release</C> branch), not from the
        HestiaNG fork. That is the design — the base stack is stock Hestia; HestiaNG is the
        panel layered on top in steps 2–3. Do not point the wrapper at the fork expecting a
        different base.
      </P>
      <Code
        label="On the machine, as root — interactive default install"
        code={`ssh root@host.domain.tld
apt-get update && apt-get install -y ca-certificates wget curl lsb-release
wget https://raw.githubusercontent.com/hestiacp/hestiacp/release/install/hst-install.sh
bash hst-install.sh -h        # every flag, with defaults
bash hst-install.sh           # interactive: hostname, admin email, password`}
      />
      <P>
        For an unattended or lean install, pass flags explicitly (full list from the installer's
        help in <C>install/hst-install-debian.sh</C>; defaults in parentheses):{" "}
        <C>--apache</C> (yes), <C>--phpfpm</C> (yes), <C>--multiphp</C> (no; also accepts a
        version list like <C>8.3,8.4</C>), <C>--vsftpd</C> (yes), <C>--named</C> (yes),{" "}
        <C>--mysql</C> MariaDB (yes), <C>--mysql8</C> (no), <C>--postgresql</C> (no),{" "}
        <C>--exim</C> (yes), <C>--dovecot</C> (yes), <C>--clamav</C> (yes),{" "}
        <C>--spamassassin</C> (yes), <C>--iptables</C> (yes), <C>--fail2ban</C> (yes),{" "}
        <C>--quota</C> (no), <C>--webterminal</C> (no), <C>--api</C> (yes), <C>--port</C> (8083),{" "}
        <C>--lang</C> (en), <C>--interactive</C> (yes), <C>--hostname</C>, <C>--email</C>,{" "}
        <C>--username</C>, <C>--password</C>, <C>--force</C>.
      </P>
      <Code
        label="Example — unattended, lean profile (adapt the flags to the decided profile)"
        code={`bash hst-install.sh \\
  --interactive no \\
  --hostname host.domain.tld \\
  --email admin@domain.tld \\
  --username admin \\
  --password 'CHANGE-ME-strong-password' \\
  --port 8083 \\
  --api yes \\
  --multiphp no \\
  --clamav no \\
  --spamassassin no \\
  --quota no \\
  --webterminal yes \\
  --force`}
      />
      <UL>
        <li>
          <strong>What it installs:</strong> nginx (+ Apache/PHP-FPM per flags), BIND, Exim +
          Dovecot (+ ClamAV/SpamAssassin), MariaDB, vsftpd, iptables + Fail2Ban, the{" "}
          <C>hestia</C>/<C>hestia-nginx</C>/<C>hestia-php</C> packages under{" "}
          <C>/usr/local/hestia</C>, and Node.js 24 from NodeSource (for the web terminal — the
          Next.js panel reuses it later).
        </li>
        <li>
          <strong>Credentials:</strong> the admin username/password you passed (or entered), shown
          again in the completion message and emailed to the admin address. If no password is
          set, the installer generates one — capture the completion output either way.
        </li>
        <li>
          <strong>Reboot:</strong> an interactive install ends by rebooting the machine; a
          non-interactive install prints that you must restart before continuing. Plan for the
          SSH session to drop and the box to come back on its own.
        </li>
        <li>
          <strong>First login (PHP panel):</strong> <C>https://host.domain.tld:8083</C> as{" "}
          <C>admin</C>. Expect a self-signed certificate warning until the host Let's Encrypt
          certificate lands (the installer schedules <C>v-add-letsencrypt-host</C> via cron
          after reboot — it needs the hostname resolving to this machine).
        </li>
      </UL>
      <Callout title="Prove the stock install before touching the panel">
        Log in to the PHP panel, check Server → services are green, and keep this state as the
        known-good baseline. Every later step is reversible back to exactly here; if the base
        install is broken, the panel flip only hides it.
      </Callout>

      <H2 id="bundle">Step 2 — build the Next.js panel bundle</H2>
      <P>
        Build on a workstation or CI, not necessarily the target:{" "}
        <C>apps/panel/deploy/build-bundle.sh</C> produces a versioned tarball of the Next.js
        standalone tree plus the systemd unit, env template, and nginx vhost. It runs the frozen
        pnpm install, regenerates locales/WebApp catalog/theme assets, typechecks and tests{" "}
        <C>@hestiacp/lib</C>, and does the production build before packaging — a tarball existing
        means those gates passed. Building on the target also works (the installer's Node 24
        satisfies Next 16's ≥20.9 floor) but puts a full dev toolchain on a production box.
      </P>
      <Code
        label="Build machine — from a HestiaNG/hestiacp checkout at the exact commit to deploy"
        code={`git clone https://github.com/HestiaNG/hestiacp.git
cd hestiacp
corepack enable
corepack prepare pnpm@12.29.0 --activate
./apps/panel/deploy/build-bundle.sh
# -> apps/panel/dist/hestiang-panel-<version>+<commit>.tar.gz

# Smoke the bundle against the lib fixtures before shipping it:
HESTIA_BIN="$PWD/packages/hestiacp_lib/test/fixtures/bin" \\
  ./apps/panel/deploy/smoke-bundle.sh apps/panel/dist/hestiang-panel-<version>+<commit>`}
      />
      <P>
        The smoke script boots the bundle and checks <C>/api/health</C> reports{" "}
        <C>{'"status":"ok"'}</C> and <C>/login</C> renders. Record the bundle version/commit —
        it is what you will name in the deploy log and roll back from.
      </P>

      <H2 id="deploy">Step 3 — deploy the panel alongside the PHP panel</H2>
      <P>
        Copy the tarball to the machine and install it next to the PHP tree. Nothing public
        changes yet: the panel binds <C>127.0.0.1:8093</C> only, and :8083 still serves PHP
        until step 4.
      </P>
      <Code
        label="On the machine, as root"
        code={`scp hestiang-panel-<version>.tar.gz root@host.domain.tld:/root/
ssh root@host.domain.tld
tar -xzf /root/hestiang-panel-<version>.tar.gz -C /usr/local/hestia/
mv /usr/local/hestia/hestiang-panel-<version> /usr/local/hestia/web-next
install -d -o hestiaweb -g hestiaweb /usr/local/hestia/data/jobs
cp /usr/local/hestia/web-next/hestiang-panel.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now hestiang-panel
curl -s http://127.0.0.1:8093/api/health   # {"status":"ok", ...}`}
      />
      <P>
        The unit (<C>apps/panel/deploy/hestiang-panel.service</C>) runs{" "}
        <C>/usr/bin/node server.js</C> as user <C>hestiaweb</C> with working directory{" "}
        <C>/usr/local/hestia/web-next/apps/panel</C>, so the existing sudoers rule (
        <C>hestiaweb ALL=NOPASSWD:/usr/local/hestia/bin/*</C>) authorizes every <C>v-*</C>{" "}
        command exactly as it does for the PHP panel. Do not add <C>NoNewPrivileges</C> to the
        unit — it breaks sudo. Environment comes from{" "}
        <C>/usr/local/hestia/web-next/hestiang-panel.env</C>:
      </P>
      <Table
        head={["Variable", "Production value", "Notes"]}
        rows={[
          [<C key="v">HOSTNAME / PORT</C>, <C key="f">127.0.0.1 / 8093</C>, "8093, not 8084: stock nginx already holds 127.0.0.1:8084 for its status stub."],
          [<C key="v">HESTIA_BIN</C>, <C key="f">/usr/local/hestia/bin</C>, "The real command layer (fixture mode locally points this at test doubles instead)."],
          [<C key="v">HESTIA_USE_SUDO</C>, <C key="f">1</C>, "Commands run through sudo under the hestiaweb rule, as PHP does."],
          [<C key="v">HESTIA_SESSION_DIR</C>, <C key="f">/usr/local/hestia/data/sessions</C>, "Shared PHP-format sessions — FileGator and the web terminal authenticate off the same files; users stay logged in across the flip."],
          [<C key="v">HESTIA_JOB_DIR</C>, <C key="f">/usr/local/hestia/data/jobs</C>, "Background job records (WebApp installs); created above, owned by hestiaweb."],
          [<C key="v">HESTIA_BACKUP_DIR</C>, <C key="f">/backup</C>, "Where backup archives live for the download route."],
          [<C key="v">HESTIA_SESSION_TIMEOUT / HESTIA_PHP_BIN</C>, "optional", "Session inactivity seconds (PHP default 1800); php CLI for password hashing in one WebApp installer."],
        ]}
      />

      <H2 id="flip">Step 4 — flip :8083 to the Next.js panel</H2>
      <P>
        Hestia's own nginx terminates TLS on :8083 with the host certificate (
        <C>/usr/local/hestia/ssl/certificate.crt</C>). The flip replaces only the{" "}
        <C>server {"{}"}</C> block in its config with{" "}
        <C>apps/panel/deploy/nginx-vhost.conf</C>: <C>location /</C> proxies to{" "}
        <C>127.0.0.1:8093</C>, <C>/fm/</C> keeps its PHP FileGator block, <C>/_shell/</C> keeps
        proxying the web terminal, and the legacy <C>/api</C> paths reach the Next panel. This
        is a reload, not a restart — do it in a maintenance window anyway on first run.
      </P>
      <Code
        label="On the machine, as root — back up, replace the server block, test, reload"
        code={`NGINX_CONF="$(find /usr/local/hestia/nginx -name nginx.conf | head -1)"
cp "$NGINX_CONF" "$NGINX_CONF.pre-hestiang"
# Replace the first balanced server { ... } block in $NGINX_CONF with
# /usr/local/hestia/web-next/nginx-vhost.conf (http-level maps stay).
# deploy/provision-testbox.sh carries a python3 snippet that does this.
hestia-nginx -t -c "$NGINX_CONF"     # panel nginx binary, not system nginx
systemctl reload hestia              # or: /usr/local/hestia/bin/v-restart-service hestia
curl -sk https://127.0.0.1:8083/login | head`}
      />
      <UL>
        <li>
          <strong>Alongside vs replacing:</strong> after the flip the Next.js panel is the public
          panel, but PHP stays installed and running — FileGator is still PHP, and the untouched
          PHP tree is the rollback target. Removing php-fpm is a later decision, not part of
          this flip.
        </li>
        <li>
          <strong>Custom backend port:</strong> if the install used <C>--port</C> other than
          8083, the vhost's <C>listen</C> lines must match it; the 8093 backend bind does not
          change.
        </li>
        <li>
          <strong>TLS:</strong> keep Hestia's nginx as the TLS terminator with the host
          certificate; a branded portal domain still reaches the panel as{" "}
          <C>https://portal.domain.tld:8083</C> once DNS points at the machine and the host
          certificate covers that name. Putting Caddy (or any second reverse proxy) in front on
          80/443 conflicts with Hestia's web stack, which owns those ports for hosted sites —
          a :443 panel front door is a separate design decision, not a config tweak.
        </li>
        <li>
          <strong>Automated alternative:</strong> <C>apps/panel/deploy/provision-testbox.sh
          &lt;hostname&gt; &lt;admin-email&gt;</C> runs the whole sequence (stock install →
          api.bats baseline → bundle → flip → api.bats again) on a throwaway box. Its defaults
          are stale — it clones <C>axonwall/hestiacp</C> branch <C>feat/hestiang-spike</C>{" "}
          unless <C>FORK_REPO</C>/<C>BRANCH</C> are overridden, and its OS check predates
          Debian 13 / Ubuntu 26.04 — so set those explicitly and read it before running it as
          root.
        </li>
      </UL>

      <H2 id="themes">Themes — normal stays normal, WHC is the branded portal</H2>
      <P>
        The installer writes <C>THEME='dark'</C> into <C>/usr/local/hestia/conf/hestia.conf</C>{" "}
        and that remains the install default: <strong>a normal Hestia machine needs no theme
        change at all.</strong> The WebHosting.coop theme (<C>webhostingcoop</C>) is selected
        only where the machine is the branded portal. Selection mirrors the PHP panel: the
        account's theme wins over the system <C>THEME</C>; pre-login (the login screen) uses the
        system theme.
      </P>
      <Callout title="The stock install does not know the WHC theme yet" tone="warn">
        Theme names come from the filesystem: <C>v-list-sys-themes</C> scans{" "}
        <C>/usr/local/hestia/web/css/themes/*.min.css</C>, and <C>v-change-user-theme</C>{" "}
        rejects names not in that list. A stock install ships only the upstream themes, so copy
        the bundled WHC stylesheet from the panel bundle into place first — otherwise neither
        the per-user command nor the Server settings dropdown will offer it. This copy step is
        derived from the source, not yet proven on hardware; the{" "}
        <C>v-list-sys-themes</C> check below is how you confirm it took.
      </Callout>
      <Code
        label="Branded portal only — on the machine, as root"
        code={`cp /usr/local/hestia/web-next/apps/panel/public/hestia/themes/webhostingcoop.min.css \\
   /usr/local/hestia/web/css/themes/
v-list-sys-themes plain        # must now list webhostingcoop

# Per account (that user only):
v-change-user-theme admin webhostingcoop

# Or system-wide, so the login screen is branded too
# (equivalently: Server settings -> theme in the panel):
v-change-sys-config-value THEME webhostingcoop`}
      />
      <UL>
        <li>
          Per-user selection is also in the panel: user edit page → theme. Existing themes (
          <C>default</C>, <C>dark</C>, <C>flat</C>, <C>vestia</C>) stay selectable alongside
          WHC; selecting WHC additionally turns on the whc-theme preset chooser, logo, and
          cross-site links in the Next.js panel.
        </li>
        <li>
          Theme changes are built, not edited on the machine: edit{" "}
          <C>web/css/src/themes/webhostingcoop.css</C> in the repo, run{" "}
          <C>pnpm --filter @hestiacp/panel theme:build</C> (drift gate:{" "}
          <C>theme:check</C>), rebuild the bundle, redeploy, and re-copy the{" "}
          <C>.min.css</C> as above. See <A href="/hestia/theming">Theming HestiaNG</A>.
        </li>
        <li>
          Rolling the theme back is selecting <C>dark</C> again the same way; deleting the
          copied CSS while accounts still reference it leaves them pointing at a missing theme.
        </li>
      </UL>

      <H2 id="backup">Backup and rollback</H2>
      <UL>
        <li>
          <strong>Before the flip:</strong> take a provider snapshot if available, copy{" "}
          <C>nginx.conf.pre-hestiang</C> off-box, and note the bundle version. On an existing
          Hestia box, also run user backups (<C>v-backup-users</C>, or{" "}
          <C>v-backup-user &lt;user&gt;</C> per account; archives land in <C>/backup</C>) and
          copy them off the machine.
        </li>
        <li>
          <strong>Panel rollback (the common case):</strong> restore the nginx block and reload;
          optionally stop the service. The PHP panel resumes exactly where it left off, and
          sessions written by the Next panel remain valid for it.
        </li>
        <li>
          <strong>Bundle rollback:</strong> keep the previous <C>web-next</C> tree (rename, don't
          delete, when deploying a new bundle) so reverting is a rename +{" "}
          <C>systemctl restart hestiang-panel</C>.
        </li>
        <li>
          <strong>Whole-machine rollback</strong> is the provider snapshot or a reinstall —
          there is no Hestia uninstaller. That is why the first run belongs on a throwaway box.
        </li>
      </UL>
      <Code
        label="Rollback to the PHP panel"
        code={`cp "$NGINX_CONF.pre-hestiang" "$NGINX_CONF"
hestia-nginx -t -c "$NGINX_CONF"
systemctl reload hestia
systemctl disable --now hestiang-panel   # optional; PHP does not need it stopped`}
      />

      <H2 id="verify">Verification checklist</H2>
      <P>Run all of it after the flip, in order; stop and roll back on the first failure you cannot explain.</P>
      <OL>
        <li>
          <strong>Services:</strong> <C>systemctl status hestiang-panel</C> active;{" "}
          <C>curl -s http://127.0.0.1:8093/api/health</C> ok; <C>v-list-sys-services</C> shows
          the installed stack (nginx, apache2/php-fpm, bind9, exim4, dovecot, mariadb, vsftpd,
          fail2ban — per profile) running.
        </li>
        <li>
          <strong>Panel login:</strong> <C>https://host.domain.tld:8083</C> loads the Next.js
          login over a valid certificate; admin login works; a session opened in the PHP panel
          before the flip is still valid; 2FA account and login-as + return work if used.
        </li>
        <li>
          <strong>Theme:</strong> normal machine still renders <C>dark</C>; branded portal
          renders WHC on login and after login, preset chooser present, no unstyled flash or
          white-on-white text at desktop and 390px widths.
        </li>
        <li>
          <strong>One real edit:</strong> change a user's name (or add a test user) in the panel
          and confirm it lands — check the account record / engine log, then revert it. Lists
          for users, web, DNS, mail, and databases render.
        </li>
        <li>
          <strong>Web smoke:</strong> add a test web domain, confirm it serves over 80/443 and
          a Let's Encrypt certificate issues (needs public DNS).
        </li>
        <li>
          <strong>DNS smoke:</strong> if BIND is authoritative, <C>dig @host.domain.tld
          test.domain.tld</C> answers; if DNS lives elsewhere, confirm the records Hestia
          expects (A, MX, SPF/DKIM/DMARC for mail) exist there.
        </li>
        <li>
          <strong>Mail smoke:</strong> if mail is installed, create a mailbox, send in and out,
          and confirm IMAP login; check the message is not rejected for missing PTR/SPF/DKIM.
        </li>
        <li>
          <strong>Satellites:</strong> FileGator (<C>/fm/</C>) and the web terminal open from
          the top bar off the shared session; a backup runs and its download streams; the
          legacy API answers one authenticated call if anything depends on it.
        </li>
        <li>
          <strong>Reboot test:</strong> reboot once and confirm the panel, web, mail, and DNS
          all come back without manual steps. This is the check that catches missing{" "}
          <C>systemctl enable</C> and hostname-reset surprises.
        </li>
      </OL>

      <H2 id="troubleshooting">Troubleshooting</H2>
      <Table
        head={["Symptom", "Check"]}
        rows={[
          ["Installer aborts immediately", "Non-root user, existing admin user/group (remove or --force), unsupported OS/version, or missing lsb-release on Ubuntu. The wrapper prints which."],
          ["Panel service crash-loops", <span key="s"><C>journalctl -u hestiang-panel -n 100</C>. <C>EADDRINUSE</C> usually means PORT collides (8084 is taken by stock nginx — the env template's 8093 avoids it); permission errors usually mean the jobs dir or session dir ownership.</span>],
          [":8083 shows 502 / old PHP panel", "The vhost replace or reload did not take: re-run hestia-nginx -t against the edited config, confirm the server block actually contains the 8093 proxy, reload hestia. 502 with a healthy /api/health points at the proxy headers/block, not the panel."],
          ["Login works via curl but not browser", "Known trap from the first live flip: X-Forwarded-Host must carry the :8083 port ($http_host, as in the shipped vhost) or Next's Server Actions check rejects real browser posts. Do not 'simplify' the shipped headers."],
          ["v-* command not found as root", <span key="s">PATH is missing the Hestia bin dir: source <C>/etc/profile.d/hestia.sh</C> (see the in-repo troubleshooting doc) or call <C>/usr/local/hestia/bin/v-…</C> in full.</span>],
          ["Theme not offered / 'Theme does not exist'", <span key="s">The <C>.min.css</C> is not in <C>/usr/local/hestia/web/css/themes/</C> yet — see the copy step under Themes, then confirm with <C>v-list-sys-themes plain</C>.</span>],
          ["Certificate warning persists", "Hostname DNS does not resolve to this machine, port 80 is blocked at the cloud firewall, or the post-reboot Let's Encrypt cron has not run/failed. Check DNS first; it is the usual cause."],
          ["Locked out by firewall/Fail2Ban", "Use the provider console. Hestia rewrites iptables on update — add rules through Hestia, and whitelist admin IPs before enabling stricter policies."],
          ["Mail sends but lands in spam / rejected", "Missing PTR (provider-side), SPF, DKIM, or DMARC records, or outbound port 25 blocked by the provider. Panel state being green does not cover any of these."],
        ]}
      />
      <P>
        Logs worth knowing: <C>journalctl -u hestiang-panel</C> (panel),{" "}
        <C>journalctl -u hestia</C> (panel nginx/php-fpm), <C>systemctl status</C> per service,
        and the per-domain logs under <C>/var/log/nginx/domains/</C> and{" "}
        <C>/var/log/apache2/domains/</C> for hosted sites.
      </P>

      <H2 id="sources">What is source-verified vs untested</H2>
      <Table
        head={["Item", "Status"]}
        rows={[
          ["OS versions, requirements, installer flags/defaults, reboot, THEME='dark' default", "Verified against install/hst-install.sh, install/hst-install-debian.sh, and docs/docs/introduction/getting-started.md in HestiaNG/hestiacp."],
          ["Wrapper downloads the upstream (hestiacp/hestiacp) installer, not the fork", "Verified in install/hst-install.sh."],
          ["Bundle build, systemd unit, env vars, 8093 bind, nginx vhost, rollback shape", "Verified against apps/panel/deploy/* and apps/panel/docs/cutover.md."],
          ["Theme selection semantics (per-user over system, login uses system)", "Verified against apps/panel/lib/panel.ts and bin/v-change-user-theme."],
          ["Copying webhostingcoop.min.css into /usr/local/hestia/web/css/themes/", "Derived from bin/v-list-sys-themes + func/main.sh paths; not yet proven on a machine."],
          ["Full sequence on fresh hardware, incl. reboot test and mail/DNS smoke", "Untested — the first machine run is the test, and this page should be corrected from it."],
          ["provision-testbox.sh defaults (fork repo/branch, OS check)", "Known stale in source; override FORK_REPO/BRANCH and re-read before use."],
        ]}
      />
      <P>
        Related: <A href="/hestia">run the panel locally in fixture mode</A> (no machine
        needed), <A href="/hestia/theming">theming</A>, and upstream's own{" "}
        <A href="https://hestiacp.com/docs/introduction/getting-started">getting-started guide</A>{" "}
        for the base install.
      </P>

      <PrevNext prev={["/hestia/theming", "Theming HestiaNG"]} next={["/troubleshooting", "Troubleshooting"]} />
    </>
  );
}
