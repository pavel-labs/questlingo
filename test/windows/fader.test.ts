import { describe, expect, it } from 'vitest';
import { Fader } from '../../src/main/windows/fader';

function createFader() {
  const clock = { time: 0 };
  return { clock, fader: new Fader(() => clock.time) };
}

describe('Fader', () => {
  it('fades when nothing happened for a while', () => {
    const { clock, fader } = createFader();
    fader.wake();
    clock.time = 7000;
    expect(fader.canFade(false)).toBe(false);
    clock.time = 9000;
    expect(fader.canFade(false)).toBe(true);
  });

  it('gives more time to a longer text', () => {
    const { clock, fader } = createFader();
    fader.wake('A'.repeat(200));
    clock.time = 20_000;
    expect(fader.canFade(false)).toBe(false);
    clock.time = 23_000;
    expect(fader.canFade(false)).toBe(true);
  });

  it('a short line does not cut the time of a long one', () => {
    const { clock, fader } = createFader();
    fader.wake('A'.repeat(200));
    clock.time = 1000;
    fader.wake('Hi');
    clock.time = 20_000;
    expect(fader.canFade(false)).toBe(false);
  });

  it('stays bright under the mouse and while the player changes something', () => {
    const { clock, fader } = createFader();
    clock.time = 60_000;
    expect(fader.canFade(true)).toBe(false);

    fader.setEditing(true);
    clock.time = 120_000;
    expect(fader.canFade(false)).toBe(false);

    fader.setEditing(false);
    expect(fader.canFade(false)).toBe(false);
    clock.time = 130_000;
    expect(fader.canFade(false)).toBe(true);
  });
});
