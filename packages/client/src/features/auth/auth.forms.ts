// Form state for the auth screens, shared by web and mobile. Each hook wires the contract schema,
// the mutation and server-side field errors; the apps only render fields and the submit button.
import { loginSchema, registerSchema } from '@repo/contracts';

import { setServerErrors } from '#/form/set-server-errors';
import { useZodForm } from '#/hooks/use-zod-form';

import { useLoginMutation, useRegisterMutation } from './auth.queries';

export function useLoginForm() {
  const form = useZodForm(loginSchema, { defaultValues: { email: '', password: '' } });
  const login = useLoginMutation();
  const onSubmit = form.handleSubmit((values) =>
    login.mutate(values, { onError: (error) => setServerErrors(form, error) }),
  );
  return { form, onSubmit, isPending: login.isPending };
}

export function useRegisterForm() {
  const form = useZodForm(registerSchema, { defaultValues: { name: '', email: '', password: '' } });
  const register = useRegisterMutation();
  const onSubmit = form.handleSubmit((values) =>
    register.mutate(values, { onError: (error) => setServerErrors(form, error) }),
  );
  return { form, onSubmit, isPending: register.isPending };
}
