import { createContext, use, useEffect, type ReactNode } from 'react';
import { getT, type TFunction, type UiLanguage } from '#shared/i18n';

const I18nContext = createContext<TFunction>(getT('en'));

interface Props {
  language: UiLanguage;
  children: ReactNode;
}

export function I18nProvider({ language, children }: Props) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <I18nContext value={getT(language)}>{children}</I18nContext>;
}

export const useT = () => use(I18nContext);
