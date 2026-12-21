import type { Message, Speech } from './messages';
import type { Region, RegionName } from './regions';
import type { Settings } from './settings';

// The contract between the pages and the main process. The main process has to handle all the
// commands, and preload scripts expose nothing else to the pages.

export interface AppInfo {
  settings: Settings;
  status: string;
  version: string;
}

export interface OverlayCommands {
  init(): AppInfo;
  updateSettings(patch: Partial<Settings>): void;
  resetSettings(): void;
  chooseFolder(): Promise<void>;
  selectRegion(name: RegionName): Promise<void>;
  clearRegion(name: RegionName): void;
  readQuest(): Promise<void>;
  forgetQuests(): void;
  suspendHotkeys(suspended: boolean): void;
  // The player is changing something, so the window stays bright
  setEditing(isEditing: boolean): void;
  pullModel(): Promise<void>;
  testTranslation(): Promise<void>;
  synthesize(voiceIds: string[], text: string, speed: number): Promise<Speech | null>;
  installUpdate(): void;
  quit(): void;
}

export interface OverlayEvents {
  message: Message;
  settings: Settings;
  status: string;
  locked: boolean;
  skip: undefined;
  repeat: undefined;
  updateReady: string;
}

export type SelectedRegion = Omit<Region, 'displayId'>;

export interface RegionCommands {
  init(): { image: string; tip: string };
  finish(region: SelectedRegion | null): void;
}

type Command = (...args: never[]) => unknown;

// Everything that goes through IPC becomes asynchronous
export type Remote<Commands> = {
  [Name in keyof Commands]: Commands[Name] extends Command
    ? (...args: Parameters<Commands[Name]>) => Promise<Awaited<ReturnType<Commands[Name]>>>
    : never;
};

export interface OverlayApi extends Remote<OverlayCommands> {
  // Returns a function that removes the listener
  on<Name extends keyof OverlayEvents>(
    event: Name,
    listener: (data: OverlayEvents[Name]) => void,
  ): () => void;
}

export type RegionApi = Remote<RegionCommands>;
