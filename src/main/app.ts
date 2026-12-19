import { app, dialog } from 'electron';
import path from 'node:path';
import { getT, type TFunction } from '#shared/i18n';
import type { OverlayCommands } from '#shared/ipc';
import { Hotkeys } from './hotkeys';
import { handleCommands } from './ipc';
import { Messages, type ShowMessage } from './messages';
import { prepareOcr, stopOcr } from './ocr/ocr';
import { ScreenReader } from './screen/screenReader';
import { getVoicesFolder, Piper } from './speech/piper';
import { VoiceLoader } from './speech/voiceLoader';
import { Status } from './status';
import { moveOldData } from './storage/oldData';
import { SeenQuests } from './storage/seenQuests';
import { SettingsStore } from './storage/settings';
import { createTranslator } from './translation/translator';
import { installUpdate, startUpdater } from './updater';
import { Overlay } from './windows/overlay';

const TEST_LINE = 'Greetings, traveler! Bring me ten wolf pelts.';

// Creates all the parts of the app and connects them to each other
export function startApp(): Overlay {
  const dataDir = app.getPath('userData');
  const voicesFolder = getVoicesFolder(dataDir);
  moveOldData(dataDir);
  moveOldData(path.dirname(voicesFolder));

  const store = new SettingsStore(path.join(dataDir, 'settings.json'), app.getLocale());
  const { settings } = store;
  const t: TFunction = (key, params) => getT(settings.uiLang)(key, params);

  const overlay = new Overlay(settings, (bounds) => store.update({ bounds }));
  const status = new Status(t, (text) => overlay.send('status', text));
  const translator = createTranslator(dataDir, settings, status.set);
  const piper = new Piper(voicesFolder, status.set);
  const voiceLoader = new VoiceLoader(piper, settings);
  const messages = new Messages({
    settings,
    translator,
    setStatus: status.set,
    onMessage: (message) => overlay.send('message', message),
  });

  const showMessage: ShowMessage = (source, paragraphs, replies) => {
    voiceLoader.prepareSpeaker(source);
    return messages.show(source, paragraphs, replies);
  };

  const screenReader = new ScreenReader({
    store,
    settings,
    overlay,
    seenQuests: new SeenQuests(path.join(dataDir, 'seen-quests.json')),
    t,
    setStatus: status.set,
    showMessage,
  });

  const hotkeyActions = {
    quest: () => screenReader.readJournal(),
    skip: () => overlay.send('skip'),
    lock: () => overlay.toggleLock(),
    hide: () => overlay.toggleVisibility(),
  };
  const hotkeys = new Hotkeys(settings, hotkeyActions, status.set);

  const prepareTranslator = () =>
    translator.prepare().catch((error) => status.set('status.error', {}, error));

  store.onChange(['opacity'], () => overlay.window.setOpacity(settings.opacity));
  store.onChange(['folder', 'game', 'regions'], () => screenReader.startGame());
  store.onChange(['hotkeys'], () => hotkeys.start());
  store.onChange(['lang'], () => piper.unloadVoices());
  store.onChange(['lang', 'engine', 'ollamaModel', 'ollamaGpu'], prepareTranslator);
  store.onChange(['lang', 'voice', 'questVoice', 'castNpc'], () => voiceLoader.prepare());
  store.onChange(['uiLang'], () => status.refresh());
  store.onAnyChange(() => overlay.send('settings', settings));

  async function chooseFolder() {
    const { canceled, filePaths } = await dialog.showOpenDialog(overlay.window, {
      title: t('settings.folder'),
      properties: ['openDirectory'],
    });
    if (!canceled) store.update({ folder: filePaths[0] });
  }

  handleCommands<OverlayCommands>(overlay.window.webContents, {
    init: () => ({ settings, status: status.text, version: app.getVersion() }),
    updateSettings: (patch) => store.update(patch),
    resetSettings: () => store.reset(),
    chooseFolder,
    selectRegion: (name) => screenReader.selectRegion(name),
    clearRegion: (name) => screenReader.clearRegion(name),
    readQuest: () => screenReader.readJournal(),
    forgetQuests: () => screenReader.forgetQuests(),
    suspendHotkeys: (suspended) => (suspended ? hotkeys.stop() : hotkeys.start()),
    pullModel: () => translator.downloadModel(),
    testTranslation: async () => {
      await showMessage({ kind: 'npc', speaker: 'Guard', priority: 'normal' }, [TEST_LINE]);
    },
    synthesize: (voiceIds, text, speed) => piper.synthesize(voiceIds, text, speed),
    installUpdate,
    quit: () => app.quit(),
  });

  app.on('will-quit', () => {
    screenReader.stop();
    translator.stop();
    piper.stop();
    hotkeys.stop();
    stopOcr();
  });

  screenReader.startGame();
  hotkeys.start();
  prepareTranslator()
    .then(prepareOcr)
    .catch((error) => status.set('status.error', {}, error));
  voiceLoader.prepare();
  screenReader.watch();
  startUpdater({
    isEnabled: () => settings.autoUpdate,
    onReady: (version) => overlay.send('updateReady', version),
  });

  return overlay;
}
