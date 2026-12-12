import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import type { ReactNode } from "react";
import Link from "next/link";
import { themeInitScript } from "@webhostingcoop/whc-theme/presets";
import { ThemeProvider } from "@webhostingcoop/whc-theme/react";
import { Footer, Header, TopBar } from "@webhostingcoop/whc-theme/chrome";
// Logo assets come from the theme package through the bundler, per
// the chrome contract (logoSrc).
import logo from "@webhostingcoop/whc-theme/assets/new-logo.svg";
import footerLogo from "@webhostingcoop/whc-theme/assets/new-footer-logo.svg";
import { Sidebar } from "@/components/sidebar";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  weight: ["400", "700", "800"],
  variable: "--font-raleway",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://dev.webhosting.coop"),
  title: {
    default: "WebHosting.coop developer docs",
    template: "%s · WebHosting.coop dev docs",
  },
  description:
    "Developer documentation for WebHosting.coop: whc-theme local development on Windows, macOS, and Linux, per-site dev environments, and the Townhall Docker Compose stack.",
};

/*
 * Cross-site chrome (TopBar/Header/Footer + theme chooser) comes from
 * @webhostingcoop/whc-theme ^0.1.4 with site="dev" (the dev site
 * value and Dev cross-site link landed in 0.1.4). The unified nav,
 * Townhall/Blog/Dev links, dashboard login, and phone number are the
 * package's; the localNav slot carries this site's own sections.
 */
const HEADER_LOCAL_NAV: [string, string][] = [
  ["/getting-started", "Get started"],
  ["/whc-theme", "whc-theme"],
  ["/townhall", "Townhall"],
];

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={raleway.variable} suppressHydrationWarning>
      <head>
        {/* No-FOUC: stamp the resolved preset before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans text-body antialiased">
        <ThemeProvider>
          <TopBar site="dev" />
          <Header
            site="dev"
            logoSrc={logo.src}
            localNav={
              <>
                {HEADER_LOCAL_NAV.map(([href, label]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </>
            }
          />
          <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-10">
            <aside>
              <Sidebar />
            </aside>
            <main className="min-w-0">{children}</main>
          </div>
          <Footer
            site="dev"
            logoSrc={footerLogo.src}
            localNav={
              <>
                <Link href="/getting-started">Developer docs</Link>
                <Link href="/whc-theme">whc-theme</Link>
              </>
            }
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
