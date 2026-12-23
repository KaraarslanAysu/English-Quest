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
  if (process.env.NODE_ENV === 'development') sources.push('/api/pronunciation/' + key);
  return sources;
}

export type PlaybackResult = 'played' | 'unavailable' | 'cancelled';

export function findLocalVoice(voices: readonly SpeechSynthesisVoice[], accent: Accent) {
  return voices.find(voice => voice.localService && voice.lang.replaceAll('_', '-').toLowerCase() === accent.toLowerCase());
}

type PlaybackOptions = { kind?: PronunciationKind; volume?: number; allowBrowserDefault?: boolean };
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
    const { kind = 'text', volume = 1, allowBrowserDefault = false } = options;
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

    const synthesis = typeof window === 'undefined' ? undefined : window.speechSynthesis;
    const voice = synthesis && findLocalVoice(synthesis.getVoices(), accent);
    if (!synthesis || (!voice && !allowBrowserDefault) || typeof SpeechSynthesisUtterance === 'undefined') return 'unavailable';

    return playTrack(finish => {
      const spoken = kind === 'letter' && text.toLowerCase() === 'z' ? (accent === 'en-GB' ? 'zed' : 'zee') : text;
      const utterance = new SpeechSynthesisUtterance(spoken);
      let started = false;
      if (voice) utterance.voice = voice;
      utterance.lang = accent;
      utterance.rate = rate;
      utterance.volume = volume;
      utterance.onstart = () => { started = true; };
      utterance.onend = () => finish(started ? 'played' : 'unavailable');
      utterance.onerror = () => finish('unavailable');
      synthesis.speak(utterance);
      return () => {
        utterance.onstart = utterance.onend = utterance.onerror = null;
        if (synthesis.speaking || synthesis.pending) synthesis.cancel();
      };
    });
  }

  return { play, stop, setRate: (rate: number) => setTrackRate?.(rate) };
}
