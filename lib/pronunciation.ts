export type Accent = 'en-US' | 'en-GB';
export type PlaybackResult = 'played' | 'unavailable' | 'cancelled';

export function findLocalVoice(voices: readonly SpeechSynthesisVoice[], accent: Accent) {
  return voices.find(voice => voice.localService && voice.lang.replaceAll('_', '-').toLowerCase() === accent.toLowerCase());
}

export function createPronunciationPlayer() {
  let generation = 0;
  let cancelTrack: (() => void) | undefined;

  function stop() {
    generation++;
    cancelTrack?.();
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

  async function play(text: string, accent: Accent, rate: number, src?: string, volume = 1): Promise<PlaybackResult> {
    stop();
    const request = generation;
    if (src) {
      const result = await playTrack(finish => {
        const audio = new Audio(src);
        audio.playbackRate = rate;
        audio.volume = volume;
        audio.preservesPitch = true;
        audio.onended = () => finish('played');
        audio.onerror = () => finish('unavailable');
        void audio.play().catch(() => finish('unavailable'));
        return () => {
          audio.onended = audio.onerror = null;
          audio.pause();
        };
      });
      if (request !== generation) return 'cancelled';
      if (result !== 'unavailable') return result;
    }

    const synthesis = window.speechSynthesis;
    const voice = synthesis && findLocalVoice(synthesis.getVoices(), accent);
    if (!voice || typeof SpeechSynthesisUtterance === 'undefined') return 'unavailable';

    return playTrack(finish => {
      const utterance = new SpeechSynthesisUtterance(text);
      let started = false;
      utterance.voice = voice;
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

  return { play, stop };
}
