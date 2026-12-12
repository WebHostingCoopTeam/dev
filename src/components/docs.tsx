import type { ReactNode } from "react";
import Link from "next/link";

/** Shared documentation primitives. Read mode: prose first, code
 *  blocks are the payload, OS-specific steps are stacked and labeled
 *  (never hidden behind tabs, so pages print and search well). */

export function PageTitle({ kicker, children, lede }: { kicker: string; children: ReactNode; lede?: ReactNode }) {
  return (
    <header className="mb-8">
      <p className="mb-2 text-sm font-bold uppercase tracking-widest text-primary">{kicker}</p>
      <h1 className="text-4xl font-extrabold leading-tight text-ink">{children}</h1>
      {lede ? <p className="mt-3 max-w-3xl text-lg leading-relaxed text-body">{lede}</p> : null}
    </header>
  );
}

export function H2({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-3 mt-10 scroll-mt-24 text-2xl font-bold text-ink">
      {children}
    </h2>
  );
}

export function H3({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="mb-2 mt-7 scroll-mt-24 text-xl font-bold text-ink">
      {children}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mb-4 max-w-3xl leading-relaxed text-body">{children}</p>;
}

export function UL({ children }: { children: ReactNode }) {
  return <ul className="mb-4 max-w-3xl list-disc space-y-1.5 pl-6 leading-relaxed text-body">{children}</ul>;
}

export function OL({ children }: { children: ReactNode }) {
  return <ol className="mb-4 max-w-3xl list-decimal space-y-1.5 pl-6 leading-relaxed text-body">{children}</ol>;
}

export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-ink">{children}</code>
  );
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-primary underline decoration-accent decoration-2 underline-offset-2">
      {children}
    </a>
  ) : (
    <Link href={href} className="font-semibold text-primary underline decoration-accent decoration-2 underline-offset-2">
      {children}
    </Link>
  );
}

/** Code block with an optional shell/OS label. `code` is a plain
 *  string so commands copy exactly as written. */
export function Code({ label, code }: { label?: string; code: string }) {
  return (
    <figure className="mb-5 max-w-3xl overflow-hidden rounded-whc-lg border border-line">
      {label ? (
        <figcaption className="border-b border-line bg-surface px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-muted">
          {label}
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto bg-primary-deep p-4 font-mono text-sm leading-relaxed text-primary-100">
        <code>{code.replace(/\n$/, "")}</code>
      </pre>
    </figure>
  );
}

export function Callout({ title, children, tone = "note" }: { title: string; children: ReactNode; tone?: "note" | "warn" }) {
  return (
    <aside
      className={`mb-5 max-w-3xl rounded-whc-lg border-l-4 p-4 leading-relaxed text-body ${
        tone === "warn" ? "border-accent-600 bg-accent-50" : "border-primary bg-surface"
      }`}
    >
      <p className="mb-1 font-bold text-ink">{title}</p>
      <div>{children}</div>
    </aside>
  );
}

export type OsName = "Linux" | "macOS" | "Windows";

/** One OS's version of a step. `verified` is honest labeling:
 *  Linux steps were run; macOS/Windows steps are written from the
 *  tools' documented installers and marked unverified until a
 *  contributor confirms them on real hardware. */
export function OsBlock({ os, verified, children }: { os: OsName; verified?: boolean; children: ReactNode }) {
  return (
    <section className="mb-5 max-w-3xl rounded-whc-lg border border-line p-4">
      <p className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-whc-pill bg-primary px-3 py-0.5 text-sm font-bold text-white">{os}</span>
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
          {verified ? "verified on Linux" : "unverified — please report corrections"}
        </span>
      </p>
      {children}
    </section>
  );
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mb-5 max-w-3xl overflow-x-auto rounded-whc-lg border border-line">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="bg-surface">
            {head.map((h) => (
              <th key={h} className="border-b border-line px-4 py-2 font-bold text-ink">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="align-top">
              {row.map((cell, j) => (
                <td key={j} className="border-b border-line px-4 py-2 leading-relaxed text-body">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Prev/next footer for linear reading through the sidebar order. */
export function PrevNext({ prev, next }: { prev?: [string, string]; next?: [string, string] }) {
  return (
    <nav aria-label="More documentation" className="mt-12 flex max-w-3xl flex-wrap justify-between gap-3 border-t border-line pt-6">
      {prev ? (
        <Link href={prev[0]} className="font-semibold text-primary">
          ← {prev[1]}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next[0]} className="font-semibold text-primary">
          {next[1]} →
        </Link>
      ) : null}
    </nav>
  );
}
