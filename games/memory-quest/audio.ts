import type { Accent, PlaybackResult } from '../../lib/pronunciation';

export type Effect = 'book-open' | 'book-close' | 'match-success' | 'chest-open' | 'quest-complete';

const effectVolume: Record<Effect, number> = {
  'book-open': .25, 'book-close': .25, 'match-success': .55,
  'chest-open': .55, 'quest-complete': .55,
};

export function createEffects() {
  let cancel: (() => void) | undefined;
  return {
    stop: () => cancel?.(),
    play(effect: Effect) {
      cancel?.();
      return new Promise<void>(resolve => {
        let audio: HTMLAudioElement | undefined;
        const timer = setTimeout(finish, 4000);
        function finish() {
          if (cancel !== finish) return;
          clearTimeout(timer);
          cancel = undefined;
          if (audio) {
            audio.onended = audio.onerror = audio.onpause = null;
            audio.pause();
          }
          resolve();
        }
        cancel = finish;
        try {
          audio = new Audio('/audio/memory-quest/sfx/' + effect + '.mp3');
          audio.volume = effectVolume[effect];
          audio.onended = audio.onerror = audio.onpause = finish;
          void audio.play().catch(finish);
        } catch {
          finish();
        }
      });
    },
  };
}

type Settings = { effects: boolean; speech: boolean; accent: Accent };
type VoiceRequest = {
  word: string;
  revision: number;
  resolve(result?: PlaybackResult): void;
};

export function createQuestAudio(
  effects: { play(effect: Effect): Promise<void>; stop(): void },
  voice: { play(word: string, accent: Accent, rate: number, options?: { volume: number }): Promise<PlaybackResult>; stop(): void },
) {
  let settings: Settings = { effects: true, speech: true, accent: 'en-US' };
  const pending: VoiceRequest[] = [];
  let generation = 0;
  let speechRevision = 0;
  let effectsRevision = 0;
  let drain: Promise<void> | undefined;
  let phase: 'playing' | 'draining' | 'ready' | 'treasure' = 'playing';
  let lastReplay = -Infinity;

  function clearSpeech() {
    speechRevision++;
    for (const request of pending.splice(0)) request.resolve();
    voice.stop();
  }

  function stop() {
    generation++;
    clearSpeech();
    effects.stop();
    drain = undefined;
    phase = 'playing';
    lastReplay = -Infinity;
  }

  function configure(next: Settings) {
    if (settings.effects !== next.effects) {
      effectsRevision++;
      effects.stop();
    }
    if (settings.speech !== next.speech || settings.accent !== next.accent) clearSpeech();
    settings = next;
  }

  function book(effect: 'book-open' | 'book-close') {
    if (!drain && phase === 'playing' && settings.effects) void effects.play(effect);
  }

  function enqueue(word: string, matchEffect: boolean): Promise<PlaybackResult | undefined> {
    const result = new Promise<PlaybackResult | undefined>(resolve => {
      pending.push({ word, revision: speechRevision, resolve });
    });
    if (!drain) {
      const session = generation;
      drain = Promise.resolve().then(() => runQueue(session, matchEffect));
    }
    return result;
  }

  async function runQueue(session: number, matchEffect: boolean) {
    if (session !== generation) return;
    if (matchEffect && settings.effects) await effects.play('match-success');
    else effects.stop();

    while (session === generation && pending.length) {
      const request = pending.shift();
      if (!request) break;
      let result: PlaybackResult;
      try {
        result = await voice.play(request.word, settings.accent, 1, { volume: .75 });
      } catch {
        result = 'unavailable';
      }
      request.resolve(session === generation && request.revision === speechRevision ? result : undefined);
    }
    if (session === generation) drain = undefined;
  }

  function match(word: string) {
    if (phase !== 'playing') return;
    if (settings.speech) return enqueue(word, true);
    if (!drain && settings.effects) void effects.play('match-success');
  }

  async function finish() {
    if (phase !== 'playing') return false;
    phase = 'draining';
    const session = generation;
    if (settings.speech) await drain;
    if (session !== generation) return false;
    phase = 'ready';
    return true;
  }

  async function openTreasure() {
    if (phase !== 'ready') return;
    phase = 'treasure';
    if (!settings.effects) return;
    const session = generation;
    const revision = effectsRevision;
    await effects.play('chest-open');
    if (session === generation && revision === effectsRevision && settings.effects) {
      await effects.play('quest-complete');
    }
  }

  function replay(word: string, now: number) {
    if (!settings.speech || drain || phase !== 'playing' || now - lastReplay < 180) return;
    lastReplay = now;
    return enqueue(word, false);
  }

  return { stop, configure, book, match, finish, openTreasure, replay };
}
