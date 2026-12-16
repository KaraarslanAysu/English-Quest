export type Accent = 'en-US' | 'en-GB';
export type PlaybackResult = 'played' | 'unavailable' | 'cancelled';

export function findLocalVoice(voices: readonly SpeechSynthesisVoice[], accent: Accent) {
  return voices.find(voice => voice.localService && voice.lang.replaceAll('_', '-').toLowerCase() === accent.toLowerCase());
}

function diagnosticEnabled() {
  return process.env.NODE_ENV === 'development' &&
    new URLSearchParams(window.location?.search).get('pronunciationDebug') === '1';
}

function voiceDetails(voice: SpeechSynthesisVoice | null | undefined) {
  return voice ? { name: voice.name, voiceURI: voice.voiceURI, locale: voice.lang, local: voice.localService } : null;
}

export function createPronunciationPlayer() {
  let cancelTrack: (() => void) | undefined;
  let generation = 0;

  function stop() {
    generation++;
    cancelTrack?.();
  }

  function prepare() {
    const synthesis = window.speechSynthesis;
    if (!synthesis) return;
    const voices = synthesis.getVoices();
    if (!diagnosticEnabled()) return;
    const reportVoices = (event: string, entries: SpeechSynthesisVoice[]) => {
      console.info('[Pronunciation]', event, JSON.stringify({
        count: entries.length,
        US: voiceDetails(findLocalVoice(entries, 'en-US')),
        UK: voiceDetails(findLocalVoice(entries, 'en-GB')),
      }));
    };
    const onVoicesChanged = () => reportVoices('voiceschanged', synthesis.getVoices());
    reportVoices('initial voices', voices);
    synthesis.addEventListener('voiceschanged', onVoicesChanged);
    return () => synthesis.removeEventListener('voiceschanged', onVoicesChanged);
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

  async function play(text: string, accent: Accent, rate: number, src?: string): Promise<PlaybackResult> {
    stop();
    const request = generation;
    const debug = diagnosticEnabled();
    const trace = (event: string, source: string, extra?: object) => {
      if (debug) console.info('[Pronunciation]', event, JSON.stringify({ request, accent, text, rate, source, ...extra }));
    };
    if (src) {
      const result = await playTrack(finish => {
        const audio = new Audio(src);
        audio.playbackRate = rate;
        audio.preservesPitch = true;
        if (debug) audio.onplaying = () => trace('started', 'static MP3', { src, rate: audio.playbackRate });
        audio.onended = () => finish('played');
        audio.onerror = () => finish('unavailable');
        void audio.play().catch(() => finish('unavailable'));
        return () => {
          audio.onplaying = audio.onended = audio.onerror = null;
          audio.pause();
        };
      });
      trace(result, 'static MP3', { src });
      if (request !== generation) return 'cancelled';
      if (result !== 'unavailable') return result;
    }

    const synthesis = window.speechSynthesis;
    const voices = synthesis?.getVoices() ?? [];
    const voice = findLocalVoice(voices, accent);
    if (debug) trace(voice ? 'selected' : 'unavailable', 'browser TTS', { voice: voiceDetails(voice), voiceCount: voices.length });
    if (!voice || typeof SpeechSynthesisUtterance === 'undefined') return 'unavailable';

    const result = await playTrack(finish => {
      const utterance = new SpeechSynthesisUtterance(text);
      let started = false;
      utterance.voice = voice;
      utterance.lang = accent;
      utterance.rate = rate;
      utterance.onstart = () => {
        started = true;
        if (debug) trace('started', 'browser TTS', {
          utteranceVoice: voiceDetails(utterance.voice), utteranceLocale: utterance.lang,
          text: utterance.text, rate: utterance.rate,
        });
      };
      utterance.onend = () => finish(started ? 'played' : 'unavailable');
      utterance.onerror = () => finish('unavailable');
      synthesis.speak(utterance);
      return () => {
        utterance.onstart = utterance.onend = utterance.onerror = null;
        if (synthesis.speaking || synthesis.pending) synthesis.cancel();
      };
    });
    trace(result, 'browser TTS');
    return result;
  }

  return { play, stop, prepare };
}
