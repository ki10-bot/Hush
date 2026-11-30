// Embedded players never expose their audio (it is cross-origin), so the
// visuals follow a tempo instead: a calm default derived from the track, which
// you can tap in to match the real beat.

export function defaultBpm(key = '') {
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 72 + (Math.abs(h) % 49); // 72–120 BPM
}

export function createTapTempo({ maxGap = 2000, minTaps = 3 } = {}) {
  let taps = [];
  return {
    // Returns { bpm, at } once enough taps are in, else null.
    tap(now = performance.now(), wall = Date.now()) {
      if (taps.length && now - taps[taps.length - 1].now > maxGap) taps = [];
      taps.push({ now, wall });
      if (taps.length > 8) taps.shift();
      if (taps.length < minTaps) return null;
      const intervals = [];
      for (let i = 1; i < taps.length; i += 1) intervals.push(taps[i].now - taps[i - 1].now);
      intervals.sort((a, b) => a - b);
      const median = intervals[Math.floor(intervals.length / 2)];
      const bpm = Math.round(Math.min(200, Math.max(40, 60000 / median)));
      return { bpm, at: wall };
    },
    count: () => taps.length,
    reset() { taps = []; }
  };
}
