import { contextBridge } from 'electron';
import type { RegionCommands } from '#shared/ipc';
import { createRemote } from './bridge';

contextBridge.exposeInMainWorld(
  'region',
  createRemote<RegionCommands>({ init: true, finish: true }),
);
