// Real beat positions for the playing song.
//
// The embedded players (YouTube, Spotify, SoundCloud) never hand their audio
// to the page – Chrome doesn't let any extension listen in on them. What we
// *can* get is an analysis of the same recording: AcousticBrainz holds the
// Essentia analysis of millions of recordings, including the time of every
// beat. Hush finds the recording on MusicBrainz (by title, artist and
// length), then loads its beat list once and caches it. With it the visuals
// hit the song's actual beats – including tempo drift and breaks in the beat
// grid – instead of a metronome that merely has the right tempo.
//
// Only the cleaned-up title and artist are sent; no account, no key.

import { cleanSongTitle } from './bpm.js';

export const BEATS_KEY = 'hush-player:beats';
export const BEATS_LIMIT = 40;

const MB = 'https://musicbrainz.org/ws/2/recording/';
const AB = 'https://acousticbrainz.org/api/v1/';
const VERSION_WORDS = /\b(live|remix|mix|edit|version|karaoke|instrumental|acoustic|demo|cover|sped|slowed|reverb|nightcore|8d|remaster(?:ed)?|mashup|medley|a cappella|acapella|session|rehearsal)\b/i;

function fold(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function quote(text) {
  return `"${String(text).replace(/["\\]/g, ' ').trim()}"`;
}

async function getJson(url, signal) {
  const response = await fetch(url, { credentials: 'omit', signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/** Ranks MusicBrainz recordings: same title, same artist, plain version, same length. */
export function rankRecordings(recordings, { track, artist, seconds }) {
  const wantTitle = fold(track);
  const wantArtist = fold(artist);
  const wantsVersion = VERSION_WORDS.test(track);
  return (Array.isArray(recordings) ? recordings : [])
    .map((rec) => {
      const title = fold(rec?.title);
      const credit = fold((rec?.['artist-credit'] || []).map((c) => `${c?.name || ''} ${c?.artist?.name || ''}`).join(' '));
      const length = (Number(rec?.length) || 0) / 1000;
      let score = Number(rec?.score) || 0;
      if (!title || !wantTitle) return null;
      if (title === wantTitle) score += 40;
      else if (title.includes(wantTitle) || wantTitle.includes(title)) score += 10;
      else return null;
      if (wantArtist) {
        if (credit.includes(wantArtist) || wantArtist.split(' ').every((word) => credit.includes(word))) score += 30;
        else score -= 60;
      }
      const label = `${rec?.title || ''} ${rec?.disambiguation || ''}`;
      if (!wantsVersion && VERSION_WORDS.test(label)) score -= 45;
      let off = Infinity;
      if (seconds > 20 && length > 0) {
        off = Math.abs(length - seconds);
        if (off <= 2.5) score += 40;
        else if (off <= 6) score += 20;
        else if (off > 30) score -= 80;
        else score -= off * 1.5;
      }
      return { id: rec.id, score, off, length };
    })
    .filter((item) => item && /^[0-9a-f-]{36}$/.test(item.id || ''))
    .sort((a, b) => b.score - a.score || a.off - b.off);
}

/** Beat list in ms, sanity-checked (sorted, plausible gaps). */
export function cleanBeats(positions) {
  const out = [];
  let last = -Infinity;
  for (const value of Array.isArray(positions) ? positions : []) {
    const ms = Math.round(Number(value) * 1000);
    if (!Number.isFinite(ms) || ms < 0) continue;
    if (ms - last < 200) continue; // > 300 BPM: noise
    out.push(ms);
    last = ms;
  }
  return out.length >= 16 ? out : [];
}

/** Storage form: first beat + deltas, as a compact string. */
export function packBeats(beats) {
  if (!beats.length) return '';
  const parts = [beats[0]];
  for (let i = 1; i < beats.length; i += 1) parts.push(beats[i] - beats[i - 1]);
  return parts.map((n) => n.toString(36)).join('.');
}

export function unpackBeats(text) {
  if (typeof text !== 'string' || !text) return [];
  const out = [];
  let sum = 0;
  for (const part of text.split('.')) {
    const n = parseInt(part, 36);
    if (!Number.isFinite(n)) return [];
    sum += n;
    out.push(sum);
  }
  return out;
}

function median(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
}

/** How hard the song hits, 0.55–1.25, from AcousticBrainz's global descriptors. */
export function songIntensity({ danceability = 1, loudness = 0.5, onsetRate = 2.5, dynamic = 5 } = {}) {
  const dance = Math.min(1, Math.max(0, (danceability - 0.8) / 1.0));
  const loud = Math.min(1, Math.max(0, (loudness - 0.25) / 0.65));
  const busy = Math.min(1, Math.max(0, (onsetRate - 1.2) / 3.5));
  const calm = Math.min(1, Math.max(0, (dynamic - 4) / 8)); // very dynamic = classical / ballad
  return Math.round((0.55 + 0.35 * dance + 0.2 * loud + 0.2 * busy - 0.1 * calm) * 100) / 100;
}

/**
 * @returns {Promise<null | {beats:string, bpm:number, length:number, intensity:number, busy:boolean, mbid:string}>}
 */
export async function lookupBeats({ title, artist, duration = 0, signal: outer } = {}) {
  const { artist: cleanArtist, track } = cleanSongTitle(title, artist);
  if (!track) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  outer?.addEventListener?.('abort', () => controller.abort());
  const signal = controller.signal;
  try {
    const seconds = duration / 1000;
    const query = cleanArtist ? `recording:${quote(track)} AND artist:${quote(cleanArtist)}` : `recording:${quote(track)}`;
    const search = await getJson(`${MB}?fmt=json&limit=40&query=${encodeURIComponent(query)}`, signal);
    const ranked = rankRecordings(search?.recordings, { track, artist: cleanArtist, seconds }).slice(0, 25);
    if (!ranked.length) return null;
    const counts = await getJson(`${AB}count?recording_ids=${ranked.map((r) => r.id).join(';')}`, signal);
    const analysed = ranked.filter((r) => Number(counts?.[r.id]?.count) > 0);
    for (const candidate of analysed.slice(0, 2)) {
      const data = await getJson(`${AB}${candidate.id}/low-level`, signal);
      const rhythm = data?.rhythm || {};
      const beats = cleanBeats(rhythm.beats_position);
      if (!beats.length) continue;
      const length = Number(data?.metadata?.audio_properties?.length) || candidate.length || 0;
      // The analysed file has to be the same cut as what's playing.
      if (seconds > 20 && length > 0 && Math.abs(length - seconds) > 12) continue;
      const gaps = [];
      for (let i = 1; i < beats.length; i += 1) gaps.push(beats[i] - beats[i - 1]);
      let bpm = Number(rhythm.bpm) || 60000 / median(gaps);
      while (bpm > 190) bpm /= 2;
      while (bpm < 55) bpm *= 2;
      const onsetRate = Number(rhythm.onset_rate) || 2.5;
      return {
        beats: packBeats(beats),
        bpm: Math.round(bpm * 10) / 10,
        length: Math.round(length * 1000),
        intensity: songIntensity({
          danceability: Number(rhythm.danceability) || 1,
          loudness: Number(data?.lowlevel?.average_loudness) || 0.5,
          onsetRate,
          dynamic: Number(data?.lowlevel?.dynamic_complexity) || 5
        }),
        busy: onsetRate > 3.6,
        mbid: candidate.id
      };
    }
    return null;
  } finally {
    clearTimeout(timer);
  }
}
