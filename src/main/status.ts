import {
  getErrorMessage,
  type TFunction,
  type TranslationKey,
  type TranslationParams,
} from '#shared/i18n';

export type SetStatus = (key: TranslationKey, params?: TranslationParams, error?: unknown) => void;

// The line at the bottom of the window. It keeps the key, not the text, to follow the language.
export class Status {
  private getText = () => '';

  constructor(
    private t: TFunction,
    private onChange: (text: string) => void,
  ) {}

  get text() {
    return this.getText();
  }

  set: SetStatus = (key, params = {}, error) => {
    const { t } = this;
    this.getText = () => t(key, error ? { ...params, error: getErrorMessage(error, t) } : params);
    this.refresh();
  };

  refresh() {
    this.onChange(this.text);
  }
}
