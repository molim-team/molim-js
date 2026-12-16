const DEFAULT_YOUTUBE_HANDLE = 'molim_team';
const DEFAULT_CHANNEL_URL = 'https://youtube.com/@molim_team';
const MIN_LONG_VIDEO_SECONDS = 180; // استبعاد الشورتس (أقل من 3 دقائق)

/**
 * استخراج معرف فيديو يوتيوب من أي صيغة رابط معتادة.
 * يعيد null إذا كان الرابط ليس رابط فيديو يوتيوب (مثل رابط قائمة تشغيل أو موقع خارجي).
 */
export function extractYouTubeVideoId(url = '') {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = parsed.pathname.split('/').filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
      }

      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments.length >= 2 && ['live', 'embed', 'shorts', 'v'].includes(segments[0])) {
        const id = segments[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isYouTubeShortsUrl(url = '') {
  return typeof url === 'string' && /youtube\.com\/shorts\//i.test(url);
}

export function getYouTubeThumbnail(urlOrId = '', quality = 'hqdefault') {
  const id = extractYouTubeVideoId(urlOrId);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

export function parseIsoDurationToSeconds(iso = '') {
  if (!iso || typeof iso !== 'string') return 0;
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return hours * 3600 + minutes * 60 + seconds;
}

export function formatDuration(totalSeconds = 0) {
  const secs = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  if (!secs) return '';
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = secs % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${minutes}:${pad(seconds)}`;
}

function pickThumbnail(thumbnails = {}, videoId = '') {
  return (
    thumbnails.maxres?.url ||
    thumbnails.standard?.url ||
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '')
  );
}

async function fetchJson(url, revalidateSeconds = 1800) {
  const res = await fetch(url, {
    next: { revalidate: revalidateSeconds },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`YouTube API error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

/**
 * يجلب بثوث وفيديوهات القناة الطويلة تلقائياً عبر YouTube Data API v3.
 * يعتمد على playlistUploads + videos.list (استهلاك كوتا منخفض جداً: ~3 وحدات فقط).
 */
export async function fetchChannelYouTubeContent({
  handle = process.env.YOUTUBE_CHANNEL_HANDLE || DEFAULT_YOUTUBE_HANDLE,
  channelId = process.env.YOUTUBE_CHANNEL_ID || '',
  maxItems = 50,
} = {}) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const cleanHandle = String(handle || DEFAULT_YOUTUBE_HANDLE).replace(/^@/, '');
  const channelUrl = `https://youtube.com/@${cleanHandle}`;

  if (!apiKey) {
    return {
      configured: false,
      channelUrl,
      channelTitle: 'قناة مُلم',
      livestreams: [],
      videos: [],
      error: null,
    };
  }

  try {
    const channelQuery = channelId
      ? `id=${encodeURIComponent(channelId)}`
      : `forHandle=${encodeURIComponent(`@${cleanHandle}`)}`;

    const channelData = await fetchJson(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails,snippet&${channelQuery}&key=${encodeURIComponent(apiKey)}`
    );

    const channel = channelData.items?.[0];
    const uploadsPlaylistId = channel?.contentDetails?.relatedPlaylists?.uploads;

    if (!uploadsPlaylistId) {
      return {
        configured: true,
        channelUrl,
        channelTitle: channel?.snippet?.title || 'قناة مُلم',
        livestreams: [],
        videos: [],
        error: 'لم يتم العثور على قائمة رفع القناة',
      };
    }

    const playlistData = await fetchJson(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(
        uploadsPlaylistId
      )}&maxResults=${Math.min(50, Math.max(1, maxItems))}&key=${encodeURIComponent(apiKey)}`
    );

    const videoIds = (playlistData.items || [])
      .map((item) => item?.contentDetails?.videoId)
      .filter(Boolean);

    if (videoIds.length === 0) {
      return {
        configured: true,
        channelUrl,
        channelTitle: channel?.snippet?.title || 'قناة مُلم',
        livestreams: [],
        videos: [],
        error: null,
      };
    }

    const videosData = await fetchJson(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,liveStreamingDetails,statistics&id=${videoIds.join(
        ','
      )}&key=${encodeURIComponent(apiKey)}`
    );

    const livestreams = [];
    const videos = [];

    for (const item of videosData.items || []) {
      const id = item.id;
      const snippet = item.snippet || {};
      const durationSeconds = parseIsoDurationToSeconds(item.contentDetails?.duration);
      const liveDetails = item.liveStreamingDetails || null;
      const isLivestream = Boolean(liveDetails);
      const broadcastContent = snippet.liveBroadcastContent || 'none';

      const baseItem = {
        id,
        title: snippet.title || '',
        description: snippet.description || '',
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: pickThumbnail(snippet.thumbnails, id),
        publishedAt: liveDetails?.actualStartTime || liveDetails?.scheduledStartTime || snippet.publishedAt || '',
        durationSeconds,
        duration: formatDuration(durationSeconds),
        viewCount: Number(item.statistics?.viewCount || 0),
        isLivestream,
        liveStatus:
          broadcastContent === 'live'
            ? 'live'
            : broadcastContent === 'upcoming'
              ? 'upcoming'
              : 'recorded',
      };

      if (isLivestream) {
        livestreams.push(baseItem);
        continue;
      }

      // استبعاد الشورتس: الفيديوهات القصيرة أقل من 3 دقائق أو الموسومة بـ #shorts
      const titleLower = baseItem.title.toLowerCase();
      const descLower = baseItem.description.toLowerCase();
      const looksLikeShort =
        durationSeconds < MIN_LONG_VIDEO_SECONDS ||
        titleLower.includes('#shorts') ||
        descLower.includes('#shorts');

      if (!looksLikeShort) {
        videos.push(baseItem);
      }
    }

    // ترتيب البثوث: المباشر الآن أولاً ثم الأعلى مشاهدة
    livestreams.sort((a, b) => {
      const liveRankA = a.liveStatus === 'live' ? 1 : 0;
      const liveRankB = b.liveStatus === 'live' ? 1 : 0;
      if (liveRankB !== liveRankA) return liveRankB - liveRankA;
      return (b.viewCount || 0) - (a.viewCount || 0);
    });

    // ترتيب الفيديوهات الطويلة من الأعلى مشاهدة إلى الأقل
    videos.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));

    return {
      configured: true,
      channelUrl,
      channelTitle: channel?.snippet?.title || 'قناة مُلم',
      livestreams,
      videos,
      error: null,
    };
  } catch (err) {
    return {
      configured: true,
      channelUrl: DEFAULT_CHANNEL_URL,
      channelTitle: 'قناة مُلم',
      livestreams: [],
      videos: [],
      error: err instanceof Error ? err.message : 'تعذر جلب محتوى يوتيوب',
    };
  }
}
