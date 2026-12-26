import Link from "next/link";
import { notFound } from "next/navigation";
import { NativeOkfShell } from "@/src/native-okf/components/NativeOkfShell";
import { getOkfBundle } from "@/src/native-okf/server/cache";
import { conceptRouteHref } from "@/src/native-okf/shared/routes";
import { SourceActions } from "./SourceActions";

export const dynamic = "force-dynamic";

export default async function SourcePage({ params }: { params: Promise<{ id: string[] }> }) {
  const { id } = await params;
  const bundle = await getOkfBundle();
  // Exact parser IDs only. Reserved documents and filesystem paths are never looked up.
  const record = bundle.conceptsById.get(id.join("/"));
  if (!record || record.filePath !== record.id + ".md") notFound();

  const linked = new Set(record.outgoingLinks.map(link => link.targetId));
  const related = bundle.concepts.filter(item => linked.has(item.id));
  const paper = record.type === "paper" ? record : related.find(item => item.type === "paper");

  return (
    <NativeOkfShell
      title={record.title ?? record.id}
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
                <Link className="break-words hover:underline" href={"/source/" + item.id.split("/").map(encodeURIComponent).join("/")}>
                  {item.title ?? item.id}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : undefined}
    >
      <SourceActions markdown={record.rawMarkdown} filename={record.filePath.split("/").pop()!} />
      <pre className="mt-4 whitespace-pre-wrap break-words border border-line bg-white/70 p-4 text-sm leading-6 text-ink [overflow-wrap:anywhere]">{record.rawMarkdown}</pre>
    </NativeOkfShell>
  );
}
