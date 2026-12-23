// Form state for the auth screens, shared by web and mobile. Each hook wires the contract schema,
// the mutation and server-side field errors; the apps only render fields and the submit button.
import { useState } from 'react';
import { z } from 'zod';

import {
  forgotPasswordSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
  ValidationMessage,
} from '@repo/contracts';

import { setServerErrors } from '#/form/set-server-errors';
import { useZodForm } from '#/hooks/use-zod-form';

import {
  useForgotPasswordMutation,
  useLoginMutation,
  useRegisterMutation,
  useResetPasswordMutation,
} from './auth.queries';

/** Typed twice on screen; the API only ever gets `password`. */
const confirmPassword = z.string().min(1);
const isConfirmed = (values: { password: string; confirmPassword: string }) =>
  values.password === values.confirmPassword;
const MISMATCH = { path: ['confirmPassword'], error: ValidationMessage.PASSWORD_MISMATCH };

const registerFormSchema = registerSchema.extend({ confirmPassword }).refine(isConfirmed, MISMATCH);
const resetFormSchema = z
  .object({ password: passwordSchema, confirmPassword })
  .refine(isConfirmed, MISMATCH);

export function useLoginForm() {
  const form = useZodForm(loginSchema, { defaultValues: { email: '', password: '' } });
  const login = useLoginMutation();
  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, { onError: (error) => setServerErrors(form, error) }),
  );
  return { form, onSubmit, isPending: login.isPending };
}

export function useRegisterForm() {
  const form = useZodForm(registerFormSchema, {
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
  const register = useRegisterMutation();
  const onSubmit = form.handleSubmit(({ name, email, password }) =>
    register.mutate(
      { name, email, password },
      { onError: (error) => setServerErrors(form, error) },
    ),
  );
  return { form, onSubmit, isPending: register.isPending };
}

/** `sentTo` is the address once the request was accepted, whether or not it has an account. */
export function useForgotPasswordForm() {
  const form = useZodForm(forgotPasswordSchema, { defaultValues: { email: '' } });
  const forgot = useForgotPasswordMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const onSubmit = form.handleSubmit((values) =>
    forgot.mutate(values, {
      onSuccess: () => setSentTo(values.email),
      onError: (error) => setServerErrors(form, error),
    }),
  );
  return { form, onSubmit, isPending: forgot.isPending, sentTo };
}

/** `token` comes from the link in the email. */
export function useResetPasswordForm(token: string) {
  const form = useZodForm(resetFormSchema, {
    defaultValues: { password: '', confirmPassword: '' },
  });
  const reset = useResetPasswordMutation();
  const onSubmit = form.handleSubmit(({ password }) =>
    reset.mutate({ token, password }, { onError: (error) => setServerErrors(form, error) }),
  );
  return { form, onSubmit, isPending: reset.isPending, isDone: reset.isSuccess };
}
