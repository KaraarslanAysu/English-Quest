export type Accent = 'en-US' | 'en-GB';
export type PronunciationKind = 'text' | 'letter';

export function pronunciationKey(text: string, accent: Accent, kind: PronunciationKind = 'text') {
  const key = text.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!key || key.length > 200 || !/^[\p{L}\p{N}][\p{L}\p{N} .,'’!?-]*$/u.test(key)) return;
  if (kind === 'letter' && !/^[a-z]$/.test(key)) return;
  const filename = encodeURIComponent(key).replaceAll('%', '_').replaceAll("'", '_27').replaceAll('!', '_21');
  return `v1/${accent}/${kind}/${filename}.mp3`;
}

export function pronunciationSources(text: string, accent: Accent, kind: PronunciationKind) {
  const key = pronunciationKey(text, accent, kind);
  if (!key) return [];
  const sources: string[] = [];
  const localSource = '/api/pronunciation/' + key;
  const preferLocalLetter = process.env.NODE_ENV === 'development' && kind === 'letter';
  if (preferLocalLetter) sources.push(localSource);
  const bucket = process.env.NEXT_PUBLIC_PRONUNCIATION_BUCKET;
  const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (bucket && /^[a-z0-9][a-z0-9-]*$/.test(bucket) && origin) {
    try {
      const storage = new URL(origin);
      const isLocal = ['127.0.0.1', 'localhost'].includes(storage.hostname);
      if (!storage.username && !storage.password &&
        (storage.protocol === 'https:' || (process.env.NODE_ENV === 'development' && isLocal && storage.protocol === 'http:'))) {
        sources.push(`${storage.origin}/storage/v1/object/public/${bucket}/${key}`);
      }
    } catch {
      // Invalid configuration leaves the other playback sources available.
    }
  }
  if (process.env.NODE_ENV === 'development' && !preferLocalLetter) sources.push(localSource);
  return sources;
}

export type PlaybackResult = 'played' | 'unavailable' | 'cancelled';

export function pronunciationUnavailable(accent: Accent) {
  return `Pronunciation audio unavailable for ${accent === 'en-GB' ? 'UK' : 'US'} English.`;
}

type PlaybackOptions = { kind?: PronunciationKind; volume?: number };
let stopActive: (() => void) | undefined;

export function createPronunciationPlayer() {
  let generation = 0;
  let setTrackRate: ((rate: number) => void) | undefined;
  let cancelTrack: (() => void) | undefined;

  function stop() {
    generation++;
    cancelTrack?.();
    if (stopActive === stop) stopActive = undefined;
  }

  function playTrack(start: (finish: (result: PlaybackResult) => void) => () => void): Promise<PlaybackResult> {
    return new Promise(resolve => {
      let cleanup: (() => void) | undefined;
      let settled = false;
      const timer = setTimeout(() => finish('unavailable'), 12000);

      function finish(result: PlaybackResult) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cancelTrack = undefined;
        setTrackRate = undefined;
        cleanup?.();
        resolve(result);
      }

      cancelTrack = () => finish('cancelled');
      try {
        cleanup = start(finish);
        if (settled) cleanup();
      } catch {
        finish('unavailable');
      }
    });
  }

  async function play(text: string, accent: Accent, rate: number, options: PlaybackOptions = {}): Promise<PlaybackResult> {
    stopActive?.();
    stopActive = stop;
    const request = generation;
    const { kind = 'text', volume = 1 } = options;
    for (const src of pronunciationSources(text, accent, kind)) {
      const result = await playTrack(finish => {
        const audio = new Audio(src);
        setTrackRate = value => {
          rate = value;
          audio.defaultPlaybackRate = value;
          audio.playbackRate = value;
        };
        setTrackRate(rate);
        audio.volume = volume;
        audio.preservesPitch = true;
        audio.onended = () => finish('played');
        audio.onerror = () => finish('unavailable');
        audio.onpause = () => finish(audio.ended ? 'played' : 'cancelled');
        void audio.play().catch(() => finish('unavailable'));
        return () => {
          audio.onended = audio.onerror = audio.onpause = null;
          audio.pause();
        };
      });
      if (request !== generation) return 'cancelled';
      if (result !== 'unavailable') return result;
    }

    return 'unavailable';
  }

  return { play, stop, setRate: (rate: number) => setTrackRate?.(rate) };
}
