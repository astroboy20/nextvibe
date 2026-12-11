"use client";

import { ReactNode } from "react";

/** Section wrapper */
export function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 mb-12 sm:mb-16">
      {children}
    </section>
  );
}

/** H1 page title */
export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-3 leading-tight">
      {children}
    </h1>
  );
}

/** H2 section title */
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-lg sm:text-xl font-semibold text-foreground mt-8 sm:mt-10 mb-3 sm:mb-4 pb-2 border-b border-border">
      {children}
    </h2>
  );
}

/** H3 endpoint title */
export function EndpointTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-sm sm:text-base font-semibold text-foreground mt-7 sm:mt-8 mb-2 sm:mb-3">
      {children}
    </h3>
  );
}

/** Body text */
export function P({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm text-muted-foreground leading-relaxed mb-3">
      {children}
    </p>
  );
}

/** HTTP method + path badge */
export function Endpoint({
  method,
  path,
  auth = true,
}: {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  auth?: boolean;
}) {
  const colors: Record<string, string> = {
    GET:    "bg-blue-50 text-blue-700 border-blue-200",
    POST:   "bg-green-50 text-green-700 border-green-200",
    PATCH:  "bg-amber-50 text-amber-700 border-amber-200",
    PUT:    "bg-orange-50 text-orange-700 border-orange-200",
    DELETE: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <div className="flex flex-wrap items-center gap-2 my-3 sm:my-4">
      <span className={`shrink-0 px-2.5 py-1 rounded-md text-xs font-bold border ${colors[method]}`}>
        {method}
      </span>
      {/* path wraps on tiny screens */}
      <code className="text-xs sm:text-sm text-foreground font-mono bg-muted px-2.5 sm:px-3 py-1 rounded-md border border-border break-all">
        {path}
      </code>
      {!auth && (
        <span className="text-xs text-muted-foreground border border-border rounded px-2 py-0.5 whitespace-nowrap">
          No auth required
        </span>
      )}
    </div>
  );
}

/** Parameter table — horizontally scrollable on small screens */
export function ParamTable({
  params,
}: {
  params: {
    name: string;
    type: string;
    required?: boolean;
    description: string;
  }[];
}) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-xs min-w-[480px]">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium w-32">Parameter</th>
            <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium w-24">Type</th>
            <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium w-20">Required</th>
            <th className="text-left px-3 sm:px-4 py-2.5 text-muted-foreground font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map((p) => (
            <tr key={p.name} className="border-b border-border last:border-0 align-top">
              <td className="px-3 sm:px-4 py-2.5">
                <code className="text-primary font-mono font-medium">{p.name}</code>
              </td>
              <td className="px-3 sm:px-4 py-2.5 text-blue-600 font-mono whitespace-nowrap">{p.type}</td>
              <td className="px-3 sm:px-4 py-2.5">
                {p.required ? (
                  <span className="text-green-600 font-medium">Yes</span>
                ) : (
                  <span className="text-muted-foreground">No</span>
                )}
              </td>
              <td className="px-3 sm:px-4 py-2.5 text-muted-foreground leading-relaxed">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Callout / alert */
export function Callout({
  type = "info",
  children,
}: {
  type?: "info" | "warning" | "tip" | "danger";
  children: ReactNode;
}) {
  const styles = {
    info:    "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-amber-50 border-amber-200 text-amber-800",
    tip:     "bg-purple-50 border-purple-200 text-purple-800",
    danger:  "bg-red-50 border-red-200 text-red-800",
  };
  const icons = { info: "ℹ", warning: "⚠", tip: "✦", danger: "✕" };

  return (
    <div className={`flex gap-2.5 p-3 sm:p-4 rounded-lg border text-xs sm:text-sm leading-relaxed my-4 ${styles[type]}`}>
      <span className="shrink-0 font-bold mt-px">{icons[type]}</span>
      <div>{children}</div>
    </div>
  );
}

/** Inline code */
export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="text-primary bg-primary/8 px-1.5 py-0.5 rounded text-[11px] sm:text-xs font-mono font-medium">
      {children}
    </code>
  );
}

/** Navigate button */
export function NavLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 text-primary hover:text-primary/80 text-sm transition-colors font-medium"
    >
      {label}
      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
