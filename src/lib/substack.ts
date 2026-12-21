import { XMLParser } from 'fast-xml-parser';

export type SubstackPost = {
  title: string;
  link: string;
  date: Date | null;
  excerpt: string;
  image: string | null;
};

const stripTags = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * Fetch the latest posts from a Substack RSS feed at build time.
 * Pass a section slug (the part after /s/) to get only that section's posts.
 * Returns [] when no URL is set or anything fails, so the build never breaks.
 */
export async function getSubstackPosts(substackUrl: string, limit = 3, section?: string): Promise<SubstackPost[]> {
  if (!substackUrl) return [];
  const base = substackUrl.replace(/\/+$/, '');
  const feedUrl = section ? `${base}/feed?section=${encodeURIComponent(section)}` : `${base}/feed`;

  try {
    const res = await fetch(feedUrl, { headers: { Accept: 'application/rss+xml, application/xml' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();

    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
    const data = parser.parse(xml);
    const raw = data?.rss?.channel?.item ?? [];
    const items: any[] = Array.isArray(raw) ? raw : [raw];

    return items.slice(0, limit).map((item) => ({
      title: String(item.title ?? 'Untitled'),
      link: String(item.link ?? substackUrl),
      date: item.pubDate ? new Date(item.pubDate) : null,
      excerpt: stripTags(String(item.description ?? '')),
      image: item.enclosure?.url ?? null,
    }));
  } catch (err) {
    console.warn(`[substack] Could not load ${feedUrl}: ${(err as Error).message}`);
    return [];
  }
}
