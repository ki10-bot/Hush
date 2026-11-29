// Finds the tempo of the playing song so the visuals can move on the beat.
// The embedded players don't expose their audio, so Hush looks the song up in
// Deezer's public catalogue (no account, no key), which lists a BPM for most
// tracks. Only the cleaned-up title and artist are sent.

const NOISE = [
  /\((?:official|offizielles?)[^)]*\)/gi,
  /\[(?:official|offizielles?)[^\]]*\]/gi,
  /\((?:lyrics?|lyric video|audio|visuali[sz]er|hd|hq|4k|remastered(?: \d{4})?|explicit|clip officiel|video ?clip|music video|mv)\)/gi,
  /\[(?:lyrics?|lyric video|audio|visuali[sz]er|hd|hq|4k|remastered(?: \d{4})?|explicit|music video|mv)\]/gi,
  // Any bracket that only describes the upload ("4K Remaster", "HD Video").
  /[([][^)\]]*\b(?:remaster(?:ed)?|4k|hd|hq|video|audio|lyrics?|visuali[sz]er|official|live at|full album)\b[^)\]]*[)\]]/gi,
  /\b(?:official (?:music )?video|official audio|lyric video|music video)\b/gi,
  /\s[|•·]\s.*$/,
  /#\w+/g
];

export function cleanSongTitle(title = '', author = '') {
  let text = String(title || '');
  NOISE.forEach((re) => { text = text.replace(re, ' '); });
  text = text.replace(/\s+/g, ' ').trim();
  let artist = String(author || '')
    .replace(/\s*-\s*topic$/i, '')
    .replace(/vevo$/i, '')
    .replace(/\s*(?:official|offiziell)$/i, '')
    .trim();
  let track = text;
  const split = text.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (split) {
    artist = split[1].trim();
    track = split[2].trim();
  }
  // "feat. X" confuses the search more than it helps.
  track = track.replace(/\s*[([]?\b(?:feat\.?|ft\.?|featuring)\b[^)\]]*[)\]]?/gi, '').trim();
  artist = artist.replace(/\s*\b(?:feat\.?|ft\.?|featuring|&|x|,)\b.*$/i, '').trim();
  return { artist, track };
}

async function getJson(url, signal) {
  const response = await fetch(url, { credentials: 'omit', signal });
  if (!response.ok) throw new Error(String(response.status));
  const data = await response.json();
  if (data?.error) throw new Error('deezer');
  return data;
}

/**
 * @returns {Promise<number>} BPM, or 0 when unknown.
 */
export async function lookupBpm({ title, artist, duration = 0 }) {
  const { artist: cleanArtist, track } = cleanSongTitle(title, artist);
  if (!track) return 0;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const queries = [];
    if (cleanArtist) queries.push(`artist:"${cleanArtist}" track:"${track}"`);
    queries.push(cleanArtist ? `${cleanArtist} ${track}` : track);
    let candidates = [];
    for (const q of queries) {
      const data = await getJson(`https://api.deezer.com/search?limit=8&q=${encodeURIComponent(q)}`, controller.signal);
      candidates = Array.isArray(data?.data) ? data.data : [];
      if (candidates.length) break;
    }
    if (!candidates.length) return 0;
    const seconds = duration / 1000;
    if (seconds > 20) {
      // Prefer the version with the same length (radio edit vs. extended mix).
      candidates = candidates
        .map((entry) => ({ entry, off: Math.abs((Number(entry.duration) || 0) - seconds) }))
        .sort((a, b) => a.off - b.off)
        .filter((item, index) => index === 0 || item.off < 6)
        .map((item) => item.entry);
    }
    for (const candidate of candidates.slice(0, 3)) {
      if (!candidate?.id) continue;
      const detail = await getJson(`https://api.deezer.com/track/${encodeURIComponent(candidate.id)}`, controller.signal);
      let bpm = Number(detail?.bpm) || 0;
      if (bpm > 0) {
        while (bpm > 180) bpm /= 2;
        while (bpm < 60) bpm *= 2;
        return Math.round(bpm * 10) / 10;
      }
    }
    return 0;
  } catch {
    return 0;
  } finally {
    clearTimeout(timer);
  }
}
