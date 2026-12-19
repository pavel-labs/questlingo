import { GAMES, type Game } from '#shared/games';
import { api } from '../api';
import { Checkbox, Section, Select } from '../components/fields';
import { useSettings, useT } from '../settingsContext';

export function GameSection() {
  const t = useT();
  const { settings, bind } = useSettings();
  const isEq2 = settings.game === 'eq2';
  const gameOptions = Object.entries(GAMES).map(([id, name]) => ({
    value: id as Game,
    label: name ?? t('settings.otherGame'),
  }));

  return (
    <Section title={t('settings.game')}>
      <Select label={t('settings.gameName')} options={gameOptions} {...bind('game')} />
      {isEq2 && (
        <div className="row">
          <span>{t('settings.folder')}</span>
          <button className="path" title={settings.folder} onClick={() => api.chooseFolder()}>
            {settings.folder || t('settings.choose')}
          </button>
        </div>
      )}
      <Checkbox label={t('settings.speakNpc')} {...bind('speakNpc')} />
      {isEq2 && <Checkbox label={t('settings.nearby')} {...bind('nearby')} />}
    </Section>
  );
}
