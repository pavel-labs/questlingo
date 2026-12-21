import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type { OverlayApi, OverlayCommands } from '#shared/ipc';
import { createRemote } from './bridge';

const api: OverlayApi = {
  ...createRemote<OverlayCommands>({
    init: true,
    updateSettings: true,
    resetSettings: true,
    chooseFolder: true,
    selectRegion: true,
    clearRegion: true,
    readQuest: true,
    forgetQuests: true,
    suspendHotkeys: true,
    setEditing: true,
    pullModel: true,
    testTranslation: true,
    synthesize: true,
    installUpdate: true,
    quit: true,
  }),
  on: (event, listener) => {
    const handle = (_event: IpcRendererEvent, data: Parameters<typeof listener>[0]) =>
      listener(data);
    ipcRenderer.on(event, handle);
    return () => ipcRenderer.off(event, handle);
  },
};

contextBridge.exposeInMainWorld('questlingo', api);
