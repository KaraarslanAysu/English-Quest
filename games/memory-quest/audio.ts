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
            audio.onended = audio.onerror = null;
            audio.pause();
          }
          resolve();
        }
        cancel = finish;
        try {
          audio = new Audio('/audio/memory-quest/sfx/' + effect + '.mp3');
          audio.volume = effectVolume[effect];
          audio.onended = audio.onerror = finish;
          void audio.play().catch(finish);
        } catch {
          finish();
        }
      });
    },
  };
}

type Settings = { effects: boolean; speech: boolean; accent: Accent };
type Channel = 'effects' | 'speech';

export function createQuestAudio(
  effects: { play(effect: Effect): Promise<void>; stop(): void },
  voice: { play(word: string, accent: Accent, rate: number, options?: { volume: number }): Promise<PlaybackResult>; stop(): void },
) {
  let settings: Settings = { effects: true, speech: true, accent: 'en-US' };
  const revisions = { effects: 0, speech: 0 };
  let generation = 0;
  let active: Channel | undefined;
  let flow: 'match' | 'final' | 'replay' | undefined;
  let lastReplay = -Infinity;

  function stopChannel(channel: Channel) {
    if (active !== channel) return;
    if (channel === 'effects') effects.stop();
    else voice.stop();
    active = undefined;
  }

  function stop() {
    generation++;
    if (active) stopChannel(active);
    flow = undefined;
    lastReplay = -Infinity;
  }

  function configure(next: Settings) {
    if (settings.effects !== next.effects) {
      revisions.effects++;
      stopChannel('effects');
    }
    if (settings.speech !== next.speech || settings.accent !== next.accent) {
      revisions.speech++;
      stopChannel('speech');
    }
    settings = next;
  }

  async function play<T>(channel: Channel, token: number, revision: number, action: () => Promise<T>) {
    if (token !== generation || revision !== revisions[channel] || !settings[channel]) return;
    active = channel;
    try {
      return await action();
    } catch {
      return undefined;
    } finally {
      if (token === generation && revision === revisions[channel]) active = undefined;
    }
  }

  function book(effect: 'book-open' | 'book-close') {
    if (flow || !settings.effects) return;
    stopChannel('effects');
    const token = ++generation;
    void play('effects', token, revisions.effects, () => effects.play(effect));
  }

  async function match(word: string, onChest?: () => void) {
    if (flow === 'final') return;
    stop();
    flow = onChest ? 'final' : 'match';
    const token = generation;
    const { effects: fx, speech } = revisions;
    const effect = (name: Effect) => play('effects', token, fx, () => effects.play(name));
    await effect('match-success');
    const result = await play('speech', token, speech, () => voice.play(word, settings.accent, 1, { volume: .75 }));
    if (token !== generation) return;
    if (onChest) {
      onChest();
      await effect('chest-open');
      await effect('quest-complete');
    }
    if (token === generation) {
      flow = undefined;
      return result;
    }
  }

  async function replay(word: string, now: number) {
    if (!settings.speech || flow || now - lastReplay < 180) return;
    stopChannel('effects');
    const token = ++generation;
    lastReplay = now;
    flow = 'replay';
    const result = await play('speech', token, revisions.speech, () => voice.play(word, settings.accent, 1, { volume: .75 }));
    if (token === generation) {
      flow = undefined;
      return result;
    }
  }

  return { stop, configure, book, match, replay };
}
