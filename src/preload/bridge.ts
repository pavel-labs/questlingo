import { ipcRenderer } from 'electron';
import type { Remote } from '#shared/ipc';

// Lists every command, so a forgotten one is a type error
export type CommandNames<Commands> = Record<keyof Commands, true>;

export function createRemote<Commands>(names: CommandNames<Commands>) {
  const commands = Object.keys(names).map((name) => [
    name,
    (...args: unknown[]) => ipcRenderer.invoke(name, ...args),
  ]);
  return Object.fromEntries(commands) as Remote<Commands>;
}
