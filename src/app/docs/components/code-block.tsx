"use client";

import { useState } from "react";

export interface CodeSample {
  lang: string;
  label: string;
  code: string;
}

interface Props {
  samples: CodeSample[];
  title?: string;
}

export default function CodeBlock({ samples, title }: Props) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(samples[active].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl border border-border overflow-hidden my-5 sm:my-6 shadow-sm">
      {/* Tab bar */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-muted border-b border-border">
        {/* Language tabs — scroll horizontally on tiny screens */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {title && (
            <span className="text-[11px] text-muted-foreground mr-1 shrink-0 font-mono">{title}</span>
          )}
          {samples.map((s, i) => (
            <button
              key={`${s.lang}-${i}`}
              onClick={() => setActive(i)}
              className={`
                shrink-0 px-2.5 sm:px-3 py-1 rounded-md text-[11px] sm:text-xs font-medium transition-colors
                ${active === i
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-background"}
              `}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Copy button */}
        <button
          onClick={copy}
          className="shrink-0 flex items-center gap-1 px-2 py-1 rounded text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="hidden xs:inline text-green-600 font-medium">Copied</span>
            </>
          ) : (
            <>
              <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span className="hidden xs:inline">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code — horizontally scrollable, dark background always */}
      <pre className="overflow-x-auto p-4 sm:p-5 text-[11px] sm:text-xs leading-relaxed bg-slate-900 text-slate-100 font-mono">
        <code>{samples[active].code}</code>
      </pre>
    </div>
  );
}
