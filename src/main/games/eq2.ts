import path from 'node:path';
import { recognize } from '../ocr/ocr';
import { getFingerprint, isSameImage } from '../screen/fingerprint';
import type { Picture } from '../screen/picture';
import { WatchedArea } from '../screen/watchedArea';
import { compareQuests, looksLikeQuest, mergeQuest } from '../text/compare';
import { LogWatcher, parseLine } from './eq2Log';
import type { GameOptions, GameReader } from './game';

// NPC lines come from the chat log, new quests from the screen
export class Eq2Reader implements GameReader {
  private logWatcher: LogWatcher | null = null;
  private offerArea: WatchedArea;
  private lastOffer = '';

  constructor(private options: GameOptions) {
    const { overlay, setStatus } = options;
    this.offerArea = new WatchedArea({ overlay, setStatus, getFingerprint, isSame: isSameImage });
  }

  start() {
    const { settings, setStatus } = this.options;
    this.stop();

    if (!settings.folder) {
      setStatus('status.chooseFolder');
      return;
    }
    this.logWatcher = new LogWatcher(settings.folder, {
      onLine: (line) => this.handleLine(line),
      onFileChange: (file) => {
        if (file) {
          setStatus('status.watching', { file: path.basename(file) });
        } else {
          setStatus('status.noLog');
        }
      },
      onError: (error) => setStatus('status.logError', {}, error),
    });
    this.logWatcher.start();
  }

  stop() {
    this.logWatcher?.stop();
    this.logWatcher = null;
  }

  async checkScreen() {
    const { settings, seenQuests, t, showMessage } = this.options;
    const region = settings.regions['eq2.offer'];
    const newOffer = region && (await this.offerArea.getChange(region));
    if (!newOffer) return;

    const { paragraphs, confidence } = await recognize(newOffer.picture);
    const text = paragraphs.join('\n');
    if (!looksLikeQuest(text, confidence)) return;

    const change = compareQuests(paragraphs, this.lastOffer);
    if (change.kind === 'same') return;
    if (change.kind === 'different' && seenQuests.has(text)) return;

    this.lastOffer = mergeQuest(this.lastOffer, change);
    seenQuests.add(text);
    showMessage(
      { kind: 'quest', speaker: t('newQuestTitle'), priority: 'normal' },
      change.paragraphs,
    );
  }

  async readJournal(picture: Picture) {
    const { paragraphs } = await recognize(picture);
    return paragraphs;
  }

  private handleLine(line: string) {
    const npcLine = parseLine(line, this.options.settings.nearby);
    if (!npcLine) return;
    const { speaker, text } = npcLine;
    this.options.showMessage({ kind: 'npc', speaker, priority: 'normal' }, [text]);
  }
}
