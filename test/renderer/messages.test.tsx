import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import type { Message } from '#shared/messages';
import { MessageList } from '../../src/renderer/overlay/features/messages/MessageList';
import { speak } from '../../src/renderer/overlay/features/speech/speech';
import { fakeApi } from './fakeApi';
import { setInSight } from './fakeObservers';
import { renderWithSettings } from './renderWithSettings';

const createMessage = (id: number, speaker: string, patch: Partial<Message> = {}): Message => ({
  id,
  speaker,
  kind: 'npc',
  priority: 'normal',
  text: `Text ${id}`,
  lang: 'ru',
  translation: `Текст ${id}`,
  replies: [],
  ...patch,
});

it('edits one character at a time', async () => {
  const messages = [createMessage(1, 'Guard Bo'), createMessage(2, 'Lady Vox')];
  renderWithSettings(<MessageList messages={messages} isLocked={false} />);

  await userEvent.click(screen.getByRole('button', { name: 'Guard Bo' }));
  await userEvent.click(screen.getByRole('button', { name: 'Lady Vox' }));
  expect(screen.getAllByRole('combobox')).toHaveLength(2);

  const [, character] = screen.getAllByRole('combobox');
  await userEvent.selectOptions(character, 'giant');
  expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({
    roles: { 'Lady Vox': { character: 'giant' } },
  });

  await userEvent.click(screen.getByRole('button', { name: 'Choose automatically' }));
  expect(fakeApi.updateSettings).toHaveBeenLastCalledWith({ roles: {} });
});

it('repeats a message', async () => {
  const message = createMessage(1, 'Guard Bo');
  renderWithSettings(<MessageList messages={[message]} isLocked={false} />);
  await userEvent.click(screen.getByRole('button', { name: /: Guard Bo$/ }));
  expect(speak).toHaveBeenCalledWith(message, expect.objectContaining({ uiLang: 'en' }));
});

it('shows the original when there is no translation', () => {
  const message = createMessage(1, 'Guard Bo', { translation: null });
  renderWithSettings(<MessageList messages={[message]} isLocked={false} />);
  expect(screen.getByText('Text 1')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /: Guard Bo$/ })).toBeNull();
});

it('does not pull down a player who scrolled up to read', async () => {
  const first = [createMessage(1, 'Guard Bo')];
  const { rerender } = renderWithSettings(<MessageList messages={first} isLocked={false} />);
  setInSight(false);
  vi.mocked(Element.prototype.scrollIntoView).mockClear();

  const withNew = [...first, createMessage(2, 'Lady Vox')];
  rerender(<MessageList messages={withNew} isLocked={false} />);
  expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: /New lines/ }));
  expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  setInSight(true);
  expect(screen.queryByRole('button', { name: /New lines/ })).toBeNull();
});

it('shows a quest the player asked for at once', () => {
  const first = [createMessage(1, 'Guard Bo')];
  const { rerender } = renderWithSettings(<MessageList messages={first} isLocked={false} />);
  setInSight(false);
  vi.mocked(Element.prototype.scrollIntoView).mockClear();

  const quest = createMessage(2, 'Quest', { kind: 'quest', priority: 'requested' });
  rerender(<MessageList messages={[...first, quest]} isLocked={false} />);
  expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: /New lines/ })).toBeNull();
});
