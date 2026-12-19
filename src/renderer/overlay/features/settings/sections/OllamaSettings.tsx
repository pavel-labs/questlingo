import { Button } from '../../../components/Button';
import { Hint } from '../../../components/Hint';
import { useT } from '../../../context/I18nContext';
import { api } from '../../../lib/api';
import { SettingCheckbox } from '../fields/SettingCheckbox';
import { SettingText } from '../fields/SettingText';

export function OllamaSettings() {
  const t = useT();
  return (
    <>
      <SettingText name="ollamaModel" label="settings.model" />
      <SettingCheckbox name="ollamaGpu" label="settings.gpu" />
      <Button onClick={() => api.pullModel()}>{t('settings.download')}</Button>
      <Hint>{t('settings.ollamaHint')}</Hint>
    </>
  );
}
