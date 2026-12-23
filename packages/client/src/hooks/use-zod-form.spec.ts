import type { ResolverOptions } from 'react-hook-form';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ValidationMessage } from '@repo/contracts';

import { useZodForm } from './use-zod-form';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => `translated ${key}` }),
}));
vi.mock('react-hook-form', async (original) => ({
  ...(await original()),
  useForm: (options: unknown) => ({ control: { _options: options } }),
}));

describe('useZodForm', () => {
  it('translates nested errors without walking into the DOM element they point at', async () => {
    const schema = z.object({ pay: z.object({ amount: z.number(ValidationMessage.REQUIRED) }) });
    const { resolver } = useZodForm(schema).control._options;
    const element: Record<string, unknown> = { name: 'pay.amount' };
    element.self = element;
    const options = {
      fields: { pay: { amount: { name: 'pay.amount', ref: element } } },
      shouldUseNativeValidation: false,
    } as unknown as ResolverOptions<{ pay: { amount: number } }>;

    const result = await resolver?.({ pay: { amount: Number.NaN } }, undefined, options);

    expect(result?.errors.pay?.amount?.message).toBe('translated required');
  });
});
