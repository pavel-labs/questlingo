import type { Region } from '#shared/regions';
import type { SetStatus } from '../status';
import { sleep } from '../utils';
import type { Overlay } from '../windows/overlay';
import { captureRegion, overlapsRegion } from './capture';
import type { Fingerprint } from './fingerprint';
import type { Picture } from './picture';

const STILL_TIME_MS = 400;

interface WatchedAreaOptions {
  overlay: Overlay;
  getFingerprint: (picture: Picture) => Fingerprint;
  isSame: (a: Fingerprint, b: Fingerprint) => boolean;
  setStatus: SetStatus;
}

// Returns a picture of the area only when it has changed and stopped moving
export class WatchedArea {
  private processed: Fingerprint | null = null;

  constructor(private options: WatchedAreaOptions) {}

  async getChange(region: Region) {
    const { overlay, getFingerprint, isSame, setStatus } = this.options;

    if (overlay.window.isVisible() && overlapsRegion(region, overlay.window.getBounds())) {
      setStatus('status.overlap');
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
