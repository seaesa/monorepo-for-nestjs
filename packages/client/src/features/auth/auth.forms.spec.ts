import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useLoginForm, useRegisterForm } from './auth.forms';

const { mutate, setServerErrors, form } = vi.hoisted(() => ({
  mutate: vi.fn(),
  setServerErrors: vi.fn(),
  form: {
    handleSubmit: (submit: (values: unknown) => void) => (values: unknown) => {
      submit(values);
    },
  },
}));

interface MutateOptions {
  onError: (error: unknown) => void;
}
vi.mock('#/form/set-server-errors', () => ({ setServerErrors }));
vi.mock('#/hooks/use-zod-form', () => ({ useZodForm: () => form }));
vi.mock('./auth.queries', () => ({
  useLoginMutation: () => ({ mutate, isPending: false }),
  useRegisterMutation: () => ({ mutate, isPending: true }),
}));

const forms = { useLoginForm, useRegisterForm };

beforeEach(() => {
  mutate.mockClear();
  setServerErrors.mockClear();
});

describe.each([
  ['useLoginForm', false],
  ['useRegisterForm', true],
] as const)('%s', (hook, pending) => {
  it('submits the values and maps server errors onto the form', () => {
    const { onSubmit, isPending } = forms[hook]();
    const values = { email: 'a@b.c', password: 'secret' };

    (onSubmit as (values: unknown) => void)(values);

    expect(isPending).toBe(pending);
    expect(mutate).toHaveBeenCalledWith(values, expect.any(Object));
    const [, options] = mutate.mock.calls[0] as [unknown, MutateOptions];
    const error = new Error('boom');
    options.onError(error);
    expect(setServerErrors).toHaveBeenCalledWith(form, error);
  });
});
