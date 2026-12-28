import Link from "next/link";
import { notFound } from "next/navigation";
import { NativeOkfShell } from "@/src/native-okf/components/NativeOkfShell";
import { getOkfBundle } from "@/src/native-okf/server/cache";
import { conceptRouteHref } from "@/src/native-okf/shared/routes";
import { SourceActions } from "./SourceActions";
import { MarkdownDocument } from "@/src/native-okf/components/MarkdownDocument";
import { previewHref, sourceDocument, sourceHref } from "@/src/native-okf/server/preview-links";

export const dynamic = "force-dynamic";

export default async function SourcePage({ params }: { params: Promise<{ id: string[] }> }) {
  const { id } = await params;
  const bundle = await getOkfBundle();
  const sourceId = id.join("/");
  const record = sourceDocument(bundle, sourceId);
  if (!record) notFound();

  const concept = bundle.conceptsById.get(sourceId);
  const linked = new Set(concept?.outgoingLinks.map(link => link.targetId));
  const related = bundle.concepts.filter(item => linked.has(item.id));
  const paper = concept?.type === "paper" ? concept : related.find(item => item.type === "paper");
  const yaml = record.rawMarkdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u)?.[1];

  return (
    <NativeOkfShell
      title={concept?.title ?? record.headings[0]?.text ?? record.filePath}
      eyebrow="Open Knowledge Format"
      breadcrumbs={[
        ...(paper ? [{ label: "Back to paper", href: conceptRouteHref(paper.id) }] : []),
        { label: "OKF source" },
      ]}
      aside={related.length ? (
        <nav aria-label="Linked documents" className="max-h-[65vh] overflow-auto border border-line bg-white/60 p-4">
          <h2 className="font-serif text-xl font-semibold">Linked documents</h2>
          <ul className="mt-3 space-y-3 text-sm text-blue">
            {related.map(item => (
              <li key={item.id}>
                <Link className="break-words hover:underline" href={sourceHref(item.id)}>
                  {item.title ?? item.id}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : undefined}
    >
      <SourceActions key={record.filePath} markdown={record.rawMarkdown} filename={record.filePath.split("/").pop()!}>
        {yaml && (
          <details className="mb-5 border-b border-line pb-4 text-sm">
            <summary className="cursor-pointer font-semibold text-blue">YAML metadata</summary>
            <pre className="mt-3 whitespace-pre-wrap leading-6">{yaml}</pre>
          </details>
        )}
        <MarkdownDocument
          markdown={record.markdownBody}
          sourceFilePath={record.filePath}
          resolveHref={url => previewHref(bundle, record.filePath, url)}
          className="[&_p]:whitespace-pre-line"
        />
      </SourceActions>
    </NativeOkfShell>
  );
}
