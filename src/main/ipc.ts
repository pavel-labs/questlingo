import type { WebContents } from 'electron';

type Handler = (...args: unknown[]) => unknown;

// Only this page can call the commands, and they disappear together with it
export function handleCommands<Commands extends object>(page: WebContents, commands: Commands) {
  for (const [name, handler] of Object.entries(commands) as [string, Handler][]) {
    page.ipc.handle(name, (_event, ...args) => handler(...args));
  }
}
