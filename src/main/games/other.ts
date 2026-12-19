import { readLines, recognize } from '../ocr/ocr';
import { captureRegion } from '../screen/capture';
import { getPageFingerprint, isSameText } from '../screen/fingerprint';
import type { Picture } from '../screen/picture';
import { WatchedArea } from '../screen/watchedArea';
import { compareQuests, isRepeat, looksLikeDialog, mergeQuest } from '../text/compare';
import { fixCapitals, formatName, isUpperCase } from '../text/format';
import type { GameOptions, GameReader } from './game';

// Works with any game: reads everything that appears in the selected area
export class OtherGameReader implements GameReader {
  private dialogArea: WatchedArea;
  private lastDialog = '';

  constructor(private options: GameOptions) {
    const { overlay, setStatus } = options;
    this.dialogArea = new WatchedArea({
      overlay,
      setStatus,
      getFingerprint: getPageFingerprint,
      isSame: isSameText,
    });
  }

  start() {
    const { settings, setStatus } = this.options;
    setStatus(settings.regions['other.dialog'] ? 'status.watchingScreen' : 'status.chooseDialog');
  }

  stop() {}

  async checkScreen() {
    const { settings, t, showMessage } = this.options;
    const region = settings.regions['other.dialog'];
    const newDialog = region && (await this.dialogArea.getChange(region));
    if (!newDialog) return;

    const { paragraphs, confidence } = await recognize(newDialog.picture);
    const text = paragraphs.join('\n');
    if (!looksLikeDialog(text, confidence)) {
      // The window was closed, the same text will be read again next time
      this.lastDialog = '';
      return;
    }
    if (isRepeat(text, this.lastDialog)) return;

    const change = compareQuests(paragraphs, this.lastDialog);
    if (change.kind === 'same') return;
    this.lastDialog = mergeQuest(this.lastDialog, change);

    const name = await this.readName();
    showMessage(
      { kind: name ? 'npc' : 'quest', speaker: name || t('dialogTitle'), priority: 'high' },
      change.paragraphs.map(fixCapitals),
    );
  }

  async readJournal(picture: Picture) {
    const { paragraphs } = await recognize(picture);
    return paragraphs.map(fixCapitals);
  }

  private async readName(): Promise<string> {
    const region = this.options.settings.regions['other.name'];
    if (!region) return '';

    const [line] = await readLines(await captureRegion(region));
    const name = line?.text.replace(/^[^a-z]+|[^a-z]+$/gi, '') ?? '';
    return isUpperCase(name) ? formatName(name) : name;
  }
}
