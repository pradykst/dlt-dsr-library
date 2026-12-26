"use client";

import { useState } from "react";

export function SourceActions({ markdown, filename }: { markdown: string; filename: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setStatus("Copied");
    } catch {
      setStatus("Clipboard unavailable. Select the source below to copy it.");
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
    <div className="flex flex-wrap items-center gap-4 text-sm text-blue">
      <button className="underline" type="button" onClick={copy}>Copy Markdown</button>
      <button className="underline" type="button" onClick={download}>Download Markdown</button>
      <span role="status" className="text-muted">{status}</span>
    </div>
  );
}
