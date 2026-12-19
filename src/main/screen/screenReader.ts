import type { TranslationKey } from '#shared/i18n';
import type { MessageSource } from '#shared/messages';
import type { Region, RegionName } from '#shared/regions';
import { createGameReaders } from '../games';
import type { GameOptions } from '../games/game';
import type { SettingsStore } from '../storage/settings';
import { compareQuests, mergeQuest } from '../text/compare';
import { sleep } from '../utils';
import { pickRegion } from '../windows/regionPicker';
import { captureRegion, overlapsRegion } from './capture';

const REGION_TIPS: Record<RegionName, TranslationKey> = {
  'eq2.journal': 'regionTip.quest',
  'eq2.offer': 'regionTip.quest',
  'ddo.journal': 'regionTip.quest',
  'ddo.dialog': 'regionTip.dialog',
  'ddo.chat': 'regionTip.chat',
  'other.journal': 'regionTip.quest',
  'other.dialog': 'regionTip.text',
  'other.name': 'regionTip.name',
};

interface ScreenReaderOptions extends GameOptions {
  store: SettingsStore;
}

export class ScreenReader {
  private games;
  private busy = false;
  private watching = false;
  private lastJournal = '';

  constructor(private options: ScreenReaderOptions) {
    this.games = createGameReaders(options);
  }

  startGame() {
    for (const game of Object.values(this.games)) game.stop();
    this.games[this.options.settings.game].start();
  }

  async selectRegion(name: RegionName) {
    if (this.busy) return;
    this.busy = true;
    try {
      await this.pickRegion(name);
    } catch (error) {
      this.options.setStatus('status.error', {}, error);
    } finally {
      this.busy = false;
    }
  }

  clearRegion(name: RegionName) {
    const { [name]: _removed, ...regions } = this.options.settings.regions;
    this.options.store.update({ regions });
  }

  async readJournal() {
    if (this.busy) return;
    this.busy = true;

    const { settings, seenQuests, t, setStatus, showMessage } = this.options;
    const { game } = settings;
    const regionName: RegionName = `${game}.journal`;
    try {
      if (!settings.regions[regionName]) await this.pickRegion(regionName);
      const region = settings.regions[regionName];
      if (!region) return;

      setStatus('status.reading');
      const paragraphs = await this.games[game].readJournal(await this.captureJournal(region));
      if (paragraphs.length === 0) {
        setStatus('status.noText');
        return;
      }
      const change = compareQuests(paragraphs, this.lastJournal);
      this.lastJournal = mergeQuest(this.lastJournal, change);
      seenQuests.add(paragraphs.join('\n'));

      const source: MessageSource = {
        kind: 'quest',
        speaker: t('questTitle'),
        priority: 'requested',
      };
      if (await showMessage(source, change.paragraphs)) setStatus('status.done');
    } catch (error) {
      setStatus('status.questError', {}, error);
    } finally {
      this.busy = false;
    }
  }

  async watch() {
    const { settings, setStatus } = this.options;
    this.watching = true;

    while (this.watching) {
      await sleep(settings.autoInterval * 1000);
      if (!this.watching || !settings.autoQuest || this.busy) continue;
      try {
        await this.games[settings.game].checkScreen();
      } catch (error) {
        setStatus('status.autoError', {}, error);
      }
    }
  }

  stop() {
    this.watching = false;
    for (const game of Object.values(this.games)) game.stop();
  }

  forgetQuests() {
    this.options.seenQuests.clear();
    this.options.setStatus('status.forgotten');
  }

  private async pickRegion(name: RegionName) {
    const { store, settings, overlay, t } = this.options;
    const region = await overlay.hideDuring(() =>
      pickRegion(overlay.window.getBounds(), t(REGION_TIPS[name])),
    );
    if (!region) return;

    store.update({ regions: { ...settings.regions, [name]: region } });
    // the selection window stays on screen for a moment after closing
    await sleep(400);
  }

  private captureJournal(region: Region) {
    const { overlay } = this.options;
    const capture = () => captureRegion(region);
    return overlapsRegion(region, overlay.window.getBounds())
      ? overlay.hideDuring(capture)
      : capture();
  }
}
