import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { getDefaultLanguages, mergeSettings, SettingsStore } from '../../src/main/storage/settings';

describe('getDefaultLanguages', () => {
  it.each([
    ['pl', { lang: 'pl', uiLang: 'pl' }],
    ['ru-RU', { lang: 'ru', uiLang: 'ru' }],
    ['de', { lang: 'de', uiLang: 'de' }],
    ['cs-CZ', { lang: 'cs', uiLang: 'cs' }],
    ['it', { lang: 'ru', uiLang: 'en' }],
    ['en-US', { lang: 'ru', uiLang: 'en' }],
  ])('%s', (locale, expected) => {
    expect(getDefaultLanguages(locale)).toEqual(expected);
  });
});

describe('mergeSettings', () => {
  it('migrates settings from 0.3', () => {
    const saved = { folder: 'C:/EQ2', rate: 1.5, corrections: 'Кинос = Кейнос' };
    const settings = mergeSettings(saved, 'pl');

    expect(settings).toMatchObject({
      folder: 'C:/EQ2',
      rate: 1.5,
      lang: 'ru',
      uiLang: 'ru',
      corrections: { ru: 'Кинос = Кейнос' },
    });
    expect(settings.hotkeys.quest).toBe('Control+Alt+Q');
  });

  it('adds the hotkeys that came in newer versions', () => {
    const hotkeys = { quest: 'Control+Shift+Q', skip: 'Control+Alt+S', lock: '', hide: 'F9' };
    const settings = mergeSettings(JSON.parse(JSON.stringify({ hotkeys })), 'pl');
    expect(settings.hotkeys).toEqual({
      ...hotkeys,
      repeat: 'Control+Alt+R',
      mute: 'Control+Alt+M',
    });
    expect(settings.idleOpacity).toBe(1);
  });

  it('replaces unknown languages', () => {
    const saved = JSON.parse('{ "lang": "xx", "uiLang": "xx" }');
    expect(mergeSettings(saved, 'pl')).toMatchObject({ lang: 'pl', uiLang: 'pl' });
  });

  it('moves the areas selected before 0.6', () => {
    const journal = { displayId: '1', x: 0, y: 0, w: 0.5, h: 0.5 };
    const settings = mergeSettings({ journal, offer: null }, 'pl');

    expect(settings.regions).toEqual({ 'eq2.journal': journal });
    expect(settings).not.toHaveProperty('journal');
  });
});

describe('SettingsStore', () => {
  function createStore() {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'questlingo-settings-'));
    const file = path.join(folder, 'settings.json');
    return { store: new SettingsStore(file, 'pl'), file };
  }

  it('saves the changes', () => {
    const { store, file } = createStore();
    store.update({ rate: 1.5 });
    expect(new SettingsStore(file, 'pl').settings).toMatchObject({ rate: 1.5, lang: 'pl' });
  });

  it('tells only about the settings that were asked for', () => {
    const { store } = createStore();
    const onVoice = vi.fn();
    const onAny = vi.fn();
    store.onChange(['voice', 'castNpc'], onVoice);
    store.onAnyChange(onAny);

    store.update({ rate: 1.5 });
    store.update({ castNpc: false, voice: 'x' });
    expect(onVoice).toHaveBeenCalledTimes(1);
    expect(onAny).toHaveBeenCalledTimes(2);
  });

  it('keeps the languages and the areas after a reset', () => {
    const { store } = createStore();
    const regions = { 'eq2.journal': { displayId: '1', x: 0, y: 0, w: 1, h: 1 } };
    store.update({ rate: 2, regions });
    store.reset();
    expect(store.settings).toMatchObject({ rate: 1.1, lang: 'pl', regions });
  });
});
