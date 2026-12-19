import { getConfidence, readLines, recognize } from '../ocr/ocr';
import {
  findGoldLines,
  getWindowFingerprint,
  hasText,
  isolateText,
  isSameText,
} from '../screen/fingerprint';
import type { Picture } from '../screen/picture';
import { WatchedArea } from '../screen/watchedArea';
import { isRepeat } from '../text/compare';
import { cleanJournal, getMasterLines, parseDialog } from './ddoText';
import type { GameOptions, GameReader } from './game';

const MIN_CONFIDENCE = 70;
const MAX_MASTER_LINES = 20;
// The name is white, so grey replies need more contrast when the window is cut out
const IGNORED_SHARE = 0.02;

// There is no chat log to follow, everything is read from the screen
export class DdoReader implements GameReader {
  private dialogArea: WatchedArea;
  private chatArea: WatchedArea;
  private lastDialog = '';
  private masterLines: string[] = [];

  constructor(private options: GameOptions) {
    const { overlay, setStatus } = options;
    const areaOptions = {
      overlay,
      setStatus,
      getFingerprint: getWindowFingerprint,
      isSame: isSameText,
    };
    this.dialogArea = new WatchedArea(areaOptions);
    this.chatArea = new WatchedArea(areaOptions);
  }

  start() {
    const { settings, setStatus } = this.options;
    setStatus(settings.regions['ddo.dialog'] ? 'status.watchingScreen' : 'status.chooseDialog');
  }

  stop() {}

  async checkScreen() {
    await Promise.all([this.checkDialog(), this.checkChat()]);
  }

  async readJournal(picture: Picture) {
    const journal = isolateText(picture, getWindowFingerprint(picture));
    const { paragraphs } = await recognize(journal, IGNORED_SHARE);
    return cleanJournal(paragraphs);
  }

  private async checkDialog() {
    const { settings, showMessage } = this.options;
    const region = settings.regions['ddo.dialog'];
    const change = region && (await this.dialogArea.getChange(region));
    if (!change) return;
    if (!hasText(change.fingerprint)) {
      // The window was closed, the same line will be read again next time
      this.lastDialog = '';
      return;
    }

    const picture = isolateText(change.picture, change.fingerprint);
    const lines = await readLines(picture, IGNORED_SHARE);
    if (getConfidence(lines) < MIN_CONFIDENCE) return;

    const goldLines = findGoldLines(picture, lines);
    const dialog = parseDialog(
      lines.map((line) => ({
        ...line,
        height: line.bottom - line.top,
        isGold: goldLines.has(line),
      })),
    );
    if (!dialog) return;

    const { speaker, paragraphs, replies } = dialog;
    const text = paragraphs.join('\n');
    if (isRepeat(text, this.lastDialog)) return;

    this.lastDialog = text;
    showMessage({ kind: 'npc', speaker, priority: 'high' }, paragraphs, replies);
  }

  private async checkChat() {
    const { settings, t, showMessage } = this.options;
    const region = settings.regions['ddo.chat'];
    const change = region && (await this.chatArea.getChange(region));
    if (!change || !hasText(change.fingerprint)) return;

    const { picture } = change;
    const lines = getMasterLines(await readLines(picture), picture.width);
    const newLines = lines.filter(
      (line) => !this.masterLines.some((known) => isRepeat(line, known)),
    );
    if (newLines.length === 0) return;

    this.masterLines = [...this.masterLines, ...newLines].slice(-MAX_MASTER_LINES);
    showMessage({ kind: 'quest', speaker: t('masterTitle'), priority: 'normal' }, newLines);
  }
}
