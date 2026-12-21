import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Message } from '#shared/messages';
import { DEFAULT_SETTINGS, type Settings } from '#shared/settings';
import { App } from '../../src/renderer/overlay/app/App';
import { ErrorBoundary } from '../../src/renderer/overlay/app/ErrorBoundary';
import { speak, stopSpeech } from '../../src/renderer/overlay/features/speech/speech';
import { emit, fakeApi } from './fakeApi';

const MESSAGE: Message = {
  id: 1,
  kind: 'npc',
  speaker: 'Guard Bo',
  priority: 'normal',
  text: 'Hello!',
  lang: 'pl',
  translation: 'Cześć!',
  replies: ['Do widzenia.'],
};

function renderApp(patch: Partial<Settings> = {}) {
  const settings: Settings = { ...DEFAULT_SETTINGS, uiLang: 'en', folder: 'C:/EQ2', ...patch };
  return render(<App info={{ settings, status: 'Ready', version: '1.0.0' }} />);
}

const send = (patch: Partial<Message> = {}) => act(() => emit('message', { ...MESSAGE, ...patch }));

describe('App', () => {
  it('opens the settings until a game is configured', () => {
    renderApp({ folder: '' });
    expect(screen.getByRole('group', { name: 'Game' })).toBeTruthy();
  });

  it('shows a message with the replies and reads it aloud', () => {
    renderApp();
    send();
    expect(screen.getByText('Cześć!')).toBeTruthy();
    expect(screen.getByText('Do widzenia.')).toBeTruthy();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(stopSpeech).not.toHaveBeenCalled();
  });

  it('interrupts the speech when the message is important', () => {
    renderApp();
    send({ priority: 'high' });
    expect(stopSpeech).toHaveBeenCalledTimes(1);
  });

  it('follows the settings that came from the main process', () => {
    renderApp();
    act(() => emit('settings', { ...DEFAULT_SETTINGS, uiLang: 'en', muted: true }));
    send();
    expect(speak).not.toHaveBeenCalled();
    expect(screen.getByText('Cześć!')).toBeTruthy();
  });

  it('repeats the last line with the hotkey', () => {
    renderApp();
    send();
    send({ id: 2, translation: null });
    vi.mocked(speak).mockClear();
    act(() => emit('repeat', undefined));
    expect(stopSpeech).toHaveBeenCalled();
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }), expect.anything());
  });

  it('goes quiet when the sound is turned off with a hotkey', () => {
    renderApp();
    act(() => emit('settings', { ...DEFAULT_SETTINGS, uiLang: 'en', muted: true }));
    expect(stopSpeech).toHaveBeenCalledTimes(1);
  });

  it('tells the main process while something is being changed', async () => {
    renderApp();
    send();
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await waitFor(() => expect(fakeApi.setEditing).toHaveBeenLastCalledWith(true));

    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(fakeApi.setEditing).toHaveBeenLastCalledWith(false));

    await userEvent.click(screen.getByRole('button', { name: 'Guard Bo' }));
    await waitFor(() => expect(fakeApi.setEditing).toHaveBeenLastCalledWith(true));
    vi.mocked(fakeApi.setEditing).mockClear();
    // From the editor to the settings: still changing something
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await act(() => Promise.resolve());
    expect(fakeApi.setEditing).not.toHaveBeenCalled();
  });

  it('closes the settings when the player asked for a quest', async () => {
    renderApp();
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    send({ kind: 'quest', priority: 'requested' });
    expect(screen.queryByRole('group', { name: 'Game' })).toBeNull();
    expect(screen.getByText('Cześć!')).toBeTruthy();
  });

  it('keeps the open editor while the settings are shown', async () => {
    renderApp();
    send();
    await userEvent.click(screen.getByRole('button', { name: 'Guard Bo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.queryByRole('combobox', { name: 'Character' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByRole('combobox', { name: 'Character' })).toBeTruthy();
  });

  it('leaves nothing to click on when the window is locked', () => {
    renderApp();
    send();
    act(() => emit('locked', true));
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(screen.getByText('Guard Bo')).toBeTruthy();
  });

  it('changes the size of the text with Ctrl and the wheel', () => {
    renderApp({ fontSize: 16 });
    const content = screen.getByRole('main');
    fireEvent.wheel(content, { deltaY: -100, ctrlKey: true });
    expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({ fontSize: 17 });

    fireEvent.wheel(content, { deltaY: 100 });
    expect(fakeApi.updateSettings).toHaveBeenCalledTimes(1);
  });

  it('offers to install a new version', async () => {
    renderApp();
    act(() => emit('updateReady', '2.0.0'));
    await userEvent.click(screen.getByRole('button', { name: /2\.0\.0/ }));
    expect(fakeApi.installUpdate).toHaveBeenCalledTimes(1);
  });
});

describe('ErrorBoundary', () => {
  it('shows a way out instead of an empty window', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('broken');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert').textContent).toContain('went wrong');
    expect(screen.getByRole('button', { name: 'Reload' })).toBeTruthy();
  });
});
