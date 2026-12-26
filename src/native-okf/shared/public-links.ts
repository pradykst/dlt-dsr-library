/** Accept only public Figshare item or DOI routes. */
export function researchArchiveUrl(value?: string): string | undefined {
  const url = value?.trim();
  if (!url) return;
  if (/^https:\/\/doi\.org\/10\.6084\/m9\.figshare\.\d+(?:\.v\d+)?$/iu.test(url) ||
      /^https:\/\/(?:[a-z0-9-]+\.)?figshare\.com\/articles\/(?:[a-z0-9_-]+\/){0,2}\d+(?:\/\d+)?\/?$/iu.test(url)) {
    return url;
  }
}
