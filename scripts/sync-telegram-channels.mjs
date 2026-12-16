import { writeFileSync } from 'fs';
import { join } from 'path';

const CHANNELS = [
  { username: 'Molim_Grants', title: 'مُلم للمنح الدراسية' },
  { username: 'Molim_Team', title: 'قناة مُلم الرئيسية' },
];

const MAX_PAGES_PER_CHANNEL = 25;
const REQUEST_DELAY_MS = 300;
const OUTPUT_PATH = join(process.cwd(), 'src', 'data', 'telegramChannelKnowledge.json');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function htmlToPlainText(htmlFragment) {
  const withBreaks = htmlFragment
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n');
  const withoutTags = withBreaks.replace(/<[^>]+>/g, '');
  return decodeHtmlEntities(withoutTags)
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function parseChannelPage(html, channelInfo) {
  const posts = [];
  const markerRegex = new RegExp(
    `data-post="${channelInfo.username}\\/(\\d+)"`,
    'gi'
  );
  const matches = [...html.matchAll(markerRegex)];

  for (let i = 0; i < matches.length; i++) {
    const startIdx = matches[i].index;
    const endIdx = i + 1 < matches.length ? matches[i + 1].index : html.length;
    const block = html.slice(startIdx, endIdx);
    const messageId = Number(matches[i][1]);

    const textMatch = block.match(
      /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/i
    );
    const timeMatch = block.match(/<time[^>]+datetime="([^"]+)"/i);

    const text = textMatch ? htmlToPlainText(textMatch[1]) : '';
    const date = timeMatch ? timeMatch[1] : new Date().toISOString();

    posts.push({
      channel: channelInfo.username,
      channelTitle: channelInfo.title,
      message_id: messageId,
      date,
      url: `https://t.me/${channelInfo.username}/${messageId}`,
      text,
    });
  }

  return posts;
}

async function fetchChannelArchive(channelInfo) {
  const collected = new Map();
  let beforeId = null;

  for (let page = 0; page < MAX_PAGES_PER_CHANNEL; page++) {
    const pageUrl = beforeId
      ? `https://t.me/s/${channelInfo.username}?before=${beforeId}`
      : `https://t.me/s/${channelInfo.username}`;

    const res = await fetch(pageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MolimKnowledgeSync/1.0)',
      },
    });

    if (!res.ok) {
      console.warn(`Warning: ${pageUrl} returned HTTP ${res.status}`);
      break;
    }

    const html = await res.text();
    const pagePosts = parseChannelPage(html, channelInfo);
    if (pagePosts.length === 0) break;

    let minIdOnPage = Infinity;
    for (const p of pagePosts) {
      if (p.message_id < minIdOnPage) minIdOnPage = p.message_id;
      if (p.text && p.text.length >= 15) {
        collected.set(`${p.channel}:${p.message_id}`, p);
      }
    }

    if (!Number.isFinite(minIdOnPage) || minIdOnPage <= 1 || minIdOnPage === beforeId) {
      break;
    }

    beforeId = minIdOnPage;
    await sleep(REQUEST_DELAY_MS);
  }

  return Array.from(collected.values());
}

async function main() {
  const allPosts = [];

  for (const ch of CHANNELS) {
    const posts = await fetchChannelArchive(ch);
    console.log(`Synced @${ch.username}: ${posts.length} posts`);
    allPosts.push(...posts);
  }

  // Deduplicate and sort newest-first
  const uniqueMap = new Map();
  for (const p of allPosts) {
    uniqueMap.set(`${p.channel}:${p.message_id}`, p);
  }

  const sorted = Array.from(uniqueMap.values()).sort((a, b) => {
    const tA = Date.parse(a.date) || 0;
    const tB = Date.parse(b.date) || 0;
    if (tB !== tA) return tB - tA;
    return b.message_id - a.message_id;
  });

  writeFileSync(OUTPUT_PATH, JSON.stringify(sorted, null, 2) + '\n', 'utf-8');
  console.log(`Saved ${sorted.length} total posts to ${OUTPUT_PATH}`);

  const turkeyPosts = sorted.filter(
    (p) => /تركيا|التركية|turkiye|ytb/i.test(p.text)
  );
  console.log(`Turkey-related posts: ${turkeyPosts.length}`);
  if (turkeyPosts[0]) {
    console.log('Sample Turkey post:', turkeyPosts[0].url, '=>', turkeyPosts[0].text.slice(0, 140));
  }
}

main().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
