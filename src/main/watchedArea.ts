import type { TranslationKey } from '../i18n';
import type { Region } from '../shared';
import type { Fingerprint } from './fingerprint';
import type { Overlay } from './overlay';
import type { Picture } from './picture';
import { captureRegion, overlapsRegion } from './screen';
import { sleep } from './utils';

const STILL_TIME_MS = 400;

interface WatchedAreaOptions {
  overlay: Overlay;
  getFingerprint: (picture: Picture) => Fingerprint;
  isSame: (a: Fingerprint, b: Fingerprint) => boolean;
  onStatus: (key: TranslationKey) => void;
}

// Returns a picture of the area only when it has changed and stopped moving
export class WatchedArea {
  private processed: Fingerprint | null = null;

  constructor(private options: WatchedAreaOptions) {}

  async getChange(region: Region) {
    const { overlay, getFingerprint, isSame, onStatus } = this.options;

    if (overlay.window.isVisible() && overlapsRegion(region, overlay.window.getBounds())) {
      onStatus('status.overlap');
      return null;
    }

    const picture = await captureRegion(region);
    const fingerprint = getFingerprint(picture);
    if (this.processed && isSame(this.processed, fingerprint)) return null;

    await sleep(STILL_TIME_MS);
    const nextFingerprint = getFingerprint(await captureRegion(region));
    if (!isSame(fingerprint, nextFingerprint)) return null;

    this.processed = fingerprint;
    return { picture, fingerprint };
  }
}
