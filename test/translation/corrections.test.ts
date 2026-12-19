import { describe, expect, it } from 'vitest';
import { applyCorrections } from '../../src/main/translation/corrections';

describe('applyCorrections', () => {
  it('replaces words and skips invalid lines', () => {
    const corrections = 'Кинос = Кейнос\n\ninvalid line';
    expect(applyCorrections('Иди в Кинос', corrections)).toBe('Иди в Кейнос');
  });
});
