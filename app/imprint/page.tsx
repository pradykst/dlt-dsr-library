import type { Metadata } from "next";
import Link from "next/link";
import { NativeOkfShell } from "@/src/native-okf/components/NativeOkfShell";

export const metadata: Metadata = { title: "Imprint" };

export default function ImprintPage() {
  return <NativeOkfShell title="Imprint" eyebrow="Legal" breadcrumbs={[{ label: "Imprint" }]}>
    <div className="max-w-3xl space-y-8 text-sm leading-7 text-ink [&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_a]:break-words [&_a]:text-blue [&_a]:underline">
      <section>
        <h2>About this service</h2>
        <p>The Design Knowledge Library provides access to research on distributed ledger systems. Each paper page identifies the publication and its authors. The linked Markdown records show how individual design concepts relate to the study.</p>
      </section>
      <section>
        <h2>Using the material</h2>
        <p>Consult the original publication before relying on a summary or generated proposal. Preserve source citations when reusing material and check the permissions that apply to each work.</p>
      </section>
      <p>See <Link href="/privacy">Privacy</Link> for details on browser storage, chat processing and external services.</p>
    </div>
  </NativeOkfShell>;
}
