import type { TFunction } from '#shared/i18n';
import type { Settings } from '#shared/settings';
import type { ShowMessage } from '../messages';
import type { Picture } from '../screen/picture';
import type { SetStatus } from '../status';
import type { SeenQuests } from '../storage/seenQuests';
import type { Overlay } from '../windows/overlay';

export interface GameOptions {
  settings: Settings;
  overlay: Overlay;
  seenQuests: SeenQuests;
  t: TFunction;
  setStatus: SetStatus;
  showMessage: ShowMessage;
}

export interface GameReader {
  // Called when the game is chosen and after its settings change
  start(): void;
  stop(): void;
  // Called every few seconds, reads what has appeared on the screen
  checkScreen(): Promise<void>;
  readJournal(picture: Picture): Promise<string[]>;
}
