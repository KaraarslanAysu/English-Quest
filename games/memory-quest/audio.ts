import type { Accent, PlaybackResult } from '../../lib/pronunciation';

export type Effect = 'book-open' | 'book-close' | 'match-success' | 'chest-open' | 'quest-complete';

export function createEffects() {
  let cancel: (() => void) | undefined;
  return {
    stop: () => cancel?.(),
    play(effect: Effect) {
      cancel?.();
      return new Promise<void>(resolve => {
        let audio: HTMLAudioElement | undefined;
        const timer = setTimeout(finish, 10000);
        function finish() {
          if (cancel !== finish) return;
          clearTimeout(timer);
          cancel = undefined;
          if (audio) {
            audio.onended = audio.onerror = null;
            audio.pause();
          }
          resolve();
        }
        cancel = finish;
        try {
          audio = new Audio('/audio/memory-quest/sfx/' + effect + '.mp3');
          audio.onended = audio.onerror = finish;
          void audio.play().catch(finish);
        } catch {
          finish();
        }
      });
    },
  };
}

export function createQuestAudio(
  effects: { play(effect: Effect): Promise<void>; stop(): void },
  voice: { play(word: string, accent: Accent, rate: number): Promise<PlaybackResult>; stop(): void },
) {
  let generation = 0;
  let priority = 0;
  let tail = Promise.resolve();
  function stop() {
    generation++;
    priority = 0;
    tail = Promise.resolve();
    effects.stop();
    voice.stop();
  }

  async function playSteps(steps: (() => Promise<unknown>)[], token: number) {
    for (const step of steps) {
      if (token !== generation) return;
      await step();
    }
  }

  function run(steps: (() => Promise<unknown>)[], important = false) {
    if (!important) {
      if (priority) return Promise.resolve();
      stop();
      return playSteps(steps, generation);
    }
    if (!priority) stop();
    priority++;
    const token = generation;
    tail = tail.then(() => playSteps(steps, token)).finally(() => {
      if (token === generation) priority--;
    });
    return tail;
  }

  return { stop, run, effect: effects.play, pronounce: voice.play };
}
