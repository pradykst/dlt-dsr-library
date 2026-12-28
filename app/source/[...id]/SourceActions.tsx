"use client";

import { useState, type ReactNode } from "react";

export function SourceActions({ markdown, filename, children }: { markdown: string; filename: string; children: ReactNode }) {
  const [raw, setRaw] = useState(false);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setStatus("Copied");
    } catch {
      setStatus("Clipboard unavailable. Select the text in Raw Markdown to copy it.");
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center gap-4 text-sm text-blue">
        <div role="group" aria-label="Source view" className="flex rounded-lg border border-line bg-white/70">
          {["Preview", "Raw Markdown"].map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={raw === (index === 1)}
              onClick={() => { setRaw(index === 1); setStatus(""); }}
              className="rounded-lg px-3 py-2 font-medium hover:underline aria-pressed:bg-blue aria-pressed:text-white"
            >{label}</button>
          ))}
        </div>
        <button className="underline" type="button" onClick={copy}>Copy Markdown</button>
        <button className="underline" type="button" onClick={download}>Download Markdown</button>
        <span role="status" className="text-muted">{status}</span>
      </div>
      <div className="mt-4 border border-line bg-white/70 p-4 text-ink">
        {raw ? <pre className="whitespace-pre-wrap break-words text-sm leading-6">{markdown}</pre> : children}
      </div>
    </div>
  );
}
