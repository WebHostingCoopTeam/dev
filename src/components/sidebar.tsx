"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const DOCS_NAV: { section: string; links: [string, string][] }[] = [
  {
    section: "Start here",
    links: [
      ["/", "Overview"],
      ["/getting-started", "Toolchain & repo map"],
    ],
  },
  {
    section: "whc-theme",
    links: [
      ["/whc-theme", "Local development"],
      ["/whc-theme/architecture", "Presets, chooser & chrome"],
      ["/whc-theme/publishing", "Publishing & consuming"],
    ],
  },
  {
    section: "Static sites",
    links: [
      ["/sites/webhosting-coop", "webhosting.coop"],
      ["/sites/blog", "Blog"],
      ["/sites/dev", "This dev site"],
      ["/sites/whc-theme-example", "whc-theme example"],
    ],
  },
  {
    section: "Townhall",
    links: [["/townhall", "Docker Compose (Linux)"]],
  },
  {
    section: "HestiaNG",
    links: [
      ["/hestia", "Run HestiaNG locally"],
      ["/hestia/theming", "Theming HestiaNG"],
      ["/hestia/machine", "HestiaNG on a machine"],
    ],
  },
  {
    section: "Reference",
    links: [["/troubleshooting", "Troubleshooting"]],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:sticky lg:top-6">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="mb-3 w-full rounded-whc border border-line bg-surface px-4 py-2 text-left font-bold text-ink lg:hidden"
      >
        {open ? "Hide documentation menu" : "Documentation menu"}
      </button>
      <nav aria-label="Documentation" className={`${open ? "block" : "hidden"} lg:block`}>
        {DOCS_NAV.map(({ section, links }) => (
          <div key={section} className="mb-5">
            <p className="mb-1.5 text-xs font-bold uppercase tracking-widest text-muted">{section}</p>
            <ul className="space-y-0.5">
              {links.map(([href, label]) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-whc px-3 py-1.5 leading-snug ${
                        active
                          ? "bg-primary font-bold text-white"
                          : "text-body hover:bg-surface hover:text-ink"
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
