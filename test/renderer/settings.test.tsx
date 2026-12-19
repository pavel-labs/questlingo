import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Settings } from '#shared/settings';
import { SettingsPanel } from '../../src/renderer/overlay/features/settings/SettingsPanel';
import { fakeApi } from './fakeApi';
import { renderWithSettings } from './renderWithSettings';

function renderPanel(settings: Partial<Settings> = {}) {
  const onClose = vi.fn();
  renderWithSettings(<SettingsPanel version="1.0.0" onClose={onClose} />, settings);
  return { onClose };
}

describe('SettingsPanel', () => {
  it('saves what the fields change', async () => {
    renderPanel();
    await userEvent.click(screen.getByRole('checkbox', { name: /Read NPC/ }));
    expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({ speakNpc: false });

    fireEvent.change(screen.getByRole('slider', { name: /Speed/ }), { target: { value: '1.5' } });
    expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({ rate: 1.5 });
  });

  it('shows the areas of the chosen game', async () => {
    renderPanel({ regions: { 'ddo.chat': { displayId: '1', x: 0, y: 0, w: 1, h: 1 } } });
    const getAreas = () => screen.getAllByRole('button', { name: /^Select on screen$/ });
    expect(getAreas()).toHaveLength(2);

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Game' }), 'ddo');
    expect(getAreas()).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(fakeApi.clearRegion).toHaveBeenCalledWith('ddo.chat');
  });

  it('shows the settings of Ollama only when it is used', async () => {
    renderPanel();
    expect(screen.queryByRole('textbox', { name: 'Model' })).toBeNull();
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Translator' }), 'ollama');
    expect(screen.getByRole('textbox', { name: 'Model' })).toBeTruthy();
  });

  it('shows the automatic voice instead of a voice of another language', () => {
    renderPanel({ lang: 'ru', questVoice: 'piper:pl_PL-gosia-medium:0' });
    const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Narrator voice' });
    expect(select.value).toBe('');
  });

  it('records a hotkey', async () => {
    renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Ctrl+Alt+Q' }));
    expect(fakeApi.suspendHotkeys).toHaveBeenLastCalledWith(true);
    await userEvent.keyboard('{Control>}{Shift>}k{/Shift}{/Control}');
    expect(fakeApi.updateSettings.mock.lastCall?.[0].hotkeys.quest).toBe('Control+Shift+K');
    expect(screen.getByRole('button', { name: 'Ctrl+Shift+K' })).toBeTruthy();
  });

  it('cancels the recording of a hotkey', async () => {
    renderPanel();
    await userEvent.click(screen.getByRole('button', { name: 'Ctrl+Alt+Q' }));
    await userEvent.keyboard('{Escape}');
    expect(fakeApi.suspendHotkeys).toHaveBeenLastCalledWith(false);
    expect(fakeApi.updateSettings).not.toHaveBeenCalled();
  });

  it('saves the names for the current language', async () => {
    renderPanel({ lang: 'pl', glossary: { ru: 'Qeynos = Кейнос' } });
    await userEvent.type(screen.getByRole('textbox', { name: /name = / }), 'Guard = Strażnik');
    await userEvent.tab();
    expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({
      glossary: { ru: 'Qeynos = Кейнос', pl: 'Guard = Strażnik' },
    });
  });

  it('closes before the test line', async () => {
    const { onClose } = renderPanel();
    await userEvent.click(screen.getByRole('button', { name: /test/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(fakeApi.testTranslation).toHaveBeenCalledTimes(1);
  });
});
