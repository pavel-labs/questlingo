import { GAMES, type Game } from '#shared/games';
import { Section } from '../../../components/Section';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { FolderField } from '../fields/FolderField';
import { SettingCheckbox } from '../fields/SettingCheckbox';
import { SettingSelect } from '../fields/SettingSelect';

export function GameSection() {
  const t = useT();
  const isEq2 = useSettings().settings.game === 'eq2';
  const gameOptions = Object.entries(GAMES).map(([id, name]) => ({
    value: id as Game,
    label: name ?? t('settings.otherGame'),
  }));

  return (
    <Section title={t('settings.game')}>
      <SettingSelect name="game" label="settings.gameName" options={gameOptions} />
      {isEq2 && <FolderField />}
      <SettingCheckbox name="speakNpc" label="settings.speakNpc" />
      {isEq2 && <SettingCheckbox name="nearby" label="settings.nearby" />}
    </Section>
  );
}
