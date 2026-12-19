import type { RegionName } from '#shared/regions';
import { Button } from '../../../components/Button';
import { Field } from '../../../components/Field';
import { useT } from '../../../context/I18nContext';
import { useSettings } from '../../../context/SettingsContext';
import { api } from '../../../lib/api';

interface Props {
  name: RegionName;
  label: string;
}

export function RegionField({ name, label }: Props) {
  const t = useT();
  const isSelected = !!useSettings().settings.regions[name];

  return (
    <Field label={label}>
      <Button onClick={() => api.selectRegion(name)}>
        {t(isSelected ? 'settings.reselect' : 'settings.select')}
      </Button>
      {isSelected && <Button onClick={() => api.clearRegion(name)}>{t('settings.remove')}</Button>}
    </Field>
  );
}
