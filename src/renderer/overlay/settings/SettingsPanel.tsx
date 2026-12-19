import { api } from '../api';
import { Checkbox, Section } from '../components/fields';
import { useSettings, useT } from '../settingsContext';
import { GameSection } from './GameSection';
import { HotkeySection } from './HotkeySection';
import { LanguageSection } from './LanguageSection';
import { ScreenSection } from './ScreenSection';
import { TranslationSection } from './TranslationSection';
import { ViewSection } from './ViewSection';
import { VoiceSection } from './VoiceSection';
import { WordListSection } from './WordListSection';

interface Props {
  version: string;
  onClose: () => void;
}

export function SettingsPanel({ version, onClose }: Props) {
  const t = useT();
  const { bind } = useSettings();

  function testVoice() {
    onClose();
    api.testTranslation();
  }

  return (
    <div className="settings">
      <LanguageSection />
      <GameSection />
      <ScreenSection />
      <TranslationSection />
      <VoiceSection onTest={testVoice} />
      <ViewSection />
      <HotkeySection />
      <WordListSection name="glossary" />
      <WordListSection name="corrections" />
      <Section title={t('settings.updates')}>
        <Checkbox label={t('settings.autoUpdate')} {...bind('autoUpdate')} />
        <p className="hint">{t('settings.version', { version })}</p>
      </Section>
      <button onClick={() => api.resetSettings()}>{t('settings.reset')}</button>
    </div>
  );
}
