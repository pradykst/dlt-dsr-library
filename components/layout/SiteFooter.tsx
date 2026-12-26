import { researchArchiveUrl } from "@/src/native-okf/shared/public-links";
import Link from "next/link";

import { CANONICAL_ROUTES } from "@/src/native-okf/shared/routes";

const footerLinks = [
  { label: "Library", href: CANONICAL_ROUTES.library },
  { label: "Chat", href: CANONICAL_ROUTES.chat },
  { label: "Imprint", href: CANONICAL_ROUTES.imprint },
  { label: "Privacy", href: CANONICAL_ROUTES.privacy },
];

export function SiteFooter() {
  const archive = researchArchiveUrl(process.env.RESEARCH_ARCHIVE_URL);
  return (
    <footer className="border-t border-line bg-white/45">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-7 text-xs text-muted sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end lg:px-8">
        <div className="space-y-1">
          <p className="font-semibold tracking-[0.08em] text-ink">DSR Knowledge Library</p>
          <p>Research prototype · Native Open Knowledge Format</p>
        </div>
        <nav aria-label="Footer navigation" className="flex max-w-2xl flex-wrap gap-x-4 gap-y-2 md:justify-end">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2"
            >
              {link.label}
            </Link>
          ))}
          {archive && <a className="hover:text-ink" href={archive} target="_blank" rel="noopener noreferrer">Research archive ↗</a>}
        </nav>
      </div>
    </footer>
  );
}
