import "server-only";

import { resolveOkfLinkTarget } from "./paths.ts";
import type { OkfBundle } from "./types.ts";

const publicDocuments = new Set(["index", "log", "papers/index", "design-knowledge/index"]);
const publicationHosts = new Set(["doi.org", "hdl.handle.net", "aisel.aisnet.org"]);

/** Look up already parsed documents only, including the public navigation indexes. */
export function sourceDocument(bundle: OkfBundle, id: string) {
  const record = bundle.conceptsById.get(id);
  if (record && record.id === id && record.filePath === id + ".md") return record;
  if (!publicDocuments.has(id)) return undefined;
  return bundle.reservedDocuments.find(item => item.filePath === id + ".md");
}

export function sourceHref(id: string) {
  return "/source/" + id.split("/").map(encodeURIComponent).join("/");
}

export function previewHref(bundle: OkfBundle, filePath: string, url: string): string {
  if (!url || url.startsWith("//") || url.includes("\\")) return "";
  try {
    const target = resolveOkfLinkTarget(filePath, url);
    if (target.kind === "external") {
      const link = new URL(url);
      return link.protocol === "https:" && !link.username && !link.password &&
        !link.port && publicationHosts.has(link.hostname) ? link.href : "";
    }
    if (target.kind !== "internal" || !target.targetId) return "";
    const doc = sourceDocument(bundle, target.targetId);
    return doc && (doc.filePath === target.targetPath || target.targetId === target.targetPath)
      ? sourceHref(target.targetId) : "";
  } catch {
    // Malformed URLs and paths escaping the bundle stay plain text.
    return "";
  }
}
