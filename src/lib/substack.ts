import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { XMLParser } from 'fast-xml-parser';

export type SubstackPost = {
  title: string;
  link: string;
  date: Date | null;
  excerpt: string;
  image: string | null;
};

type CachedPost = Omit<SubstackPost, 'date'> & { date: string | null };

const stripTags = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

// Substack refuses requests from cloud servers (GitHub Actions included), so the live build often can't
// reach the feed. Each successful fetch saves its posts here (one file per section, committed to the repo),
// and a failed fetch falls back to the last saved copy instead of showing no posts.
const CACHE_DIR = join(process.cwd(), 'src', 'data', 'substack');
const cachePath = (section?: string) => join(CACHE_DIR, `${section || 'all'}.json`);

async function readCache(section?: string): Promise<SubstackPost[]> {
  try {
    const cached: CachedPost[] = JSON.parse(await readFile(cachePath(section), 'utf8'));
    return cached.map((p) => ({ ...p, date: p.date ? new Date(p.date) : null }));
  } catch {
    return [];
  }
}

async function writeCache(posts: SubstackPost[], section?: string) {
  try {
    const out: CachedPost[] = posts.map((p) => ({ ...p, date: p.date ? p.date.toISOString() : null }));
    await mkdir(CACHE_DIR, { recursive: true });
    await writeFile(cachePath(section), JSON.stringify(out, null, 2) + '\n');
  } catch (err) {
    console.warn(`[substack] Could not save cache: ${(err as Error).message}`);
  }
}

/**
 * Fetch the latest posts from a Substack RSS feed at build time.
 * Pass a section slug (the part after /s/) to get only that section's posts.
 * If the feed can't be reached, returns the last saved copy (src/data/substack/), or [] if there is none,
 * so the build never breaks.
 */
export async function getSubstackPosts(substackUrl: string, limit = 3, section?: string): Promise<SubstackPost[]> {
  if (!substackUrl) return [];
  const base = substackUrl.replace(/\/+$/, '');
  const feedUrl = section ? `${base}/feed?section=${encodeURIComponent(section)}` : `${base}/feed`;

  try {
    const res = await fetch(feedUrl, {
      headers: {
        Accept: 'application/rss+xml, application/xml',
        'User-Agent': 'Mozilla/5.0 (compatible; mikecldi.ca site build)',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();

    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
    const data = parser.parse(xml);
    const raw = data?.rss?.channel?.item ?? [];
    const items: any[] = Array.isArray(raw) ? raw : [raw];
    if (items.length === 0) throw new Error('feed had no posts');

    const posts = items.slice(0, limit).map((item) => ({
      title: String(item.title ?? 'Untitled'),
      link: String(item.link ?? substackUrl),
      date: item.pubDate ? new Date(item.pubDate) : null,
      excerpt: stripTags(String(item.description ?? '')),
      image: item.enclosure?.url ?? null,
    }));
    await writeCache(posts, section);
    return posts;
  } catch (err) {
    const cached = await readCache(section);
    console.warn(
      `[substack] Could not load ${feedUrl}: ${(err as Error).message}` +
        (cached.length ? ` (using ${cached.length} saved posts)` : ' (no saved posts)'),
    );
    return cached.slice(0, limit);
  }
}
