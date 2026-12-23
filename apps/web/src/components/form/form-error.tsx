import type { FieldValues, UseFormReturn } from 'react-hook-form';

import { Alert, AlertDescription } from '@/components/reui/alert';

/** Errors not bound to a field (set by `setServerErrors` under `root.server`), above the fields. */
export function FormError<T extends FieldValues>({
  form,
}: {
  form: UseFormReturn<T, unknown, unknown>;
}) {
  const message = form.formState.errors.root?.server?.message;
  if (!message) return null;
  return (
    <Alert variant="destructive">
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
