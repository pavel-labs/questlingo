import { Button } from '../../components/Button';
import { useT } from '../../context/I18nContext';
import { api } from '../../lib/api';
import { useEditing } from '../../lib/useEditing';
import { GameSection } from './sections/GameSection';
import { HotkeySection } from './sections/HotkeySection';
import { LanguageSection } from './sections/LanguageSection';
import { ScreenSection } from './sections/ScreenSection';
import { TranslationSection } from './sections/TranslationSection';
import { UpdateSection } from './sections/UpdateSection';
import { ViewSection } from './sections/ViewSection';
import { VoiceSection } from './sections/VoiceSection';
import { WordListSection } from './sections/WordListSection';
import styles from './SettingsPanel.module.css';

interface Props {
  version: string;
  onClose: () => void;
}

export function SettingsPanel({ version, onClose }: Props) {
  const t = useT();
  useEditing();

  function testVoice() {
    onClose();
    api.testTranslation();
  }

  return (
    <div className={styles.panel}>
      <LanguageSection />
      <GameSection />
      <ScreenSection />
      <TranslationSection />
      <VoiceSection onTest={testVoice} />
      <ViewSection />
      <HotkeySection />
      <WordListSection name="glossary" />
      <WordListSection name="corrections" />
      <UpdateSection version={version} />
      <Button onClick={() => api.resetSettings()}>{t('settings.reset')}</Button>
    </div>
  );
}
