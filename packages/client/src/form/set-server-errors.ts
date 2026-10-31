import type { TFunction } from 'i18next';
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';

import { translateError, translateFieldError } from '@repo/i18n';

import { toApiError } from '../http/api-error';
import { getAppT } from '../i18n/i18n';

/**
 * Maps an API error onto the form: field errors go to their inputs,
 * anything else goes to `errors.root.server`. Use in a mutation's `onError`.
 */
export function setServerErrors<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'setError' | 'getValues'>,
  error: unknown,
  t: TFunction = getAppT(),
): void {
  const apiError = toApiError(error);
  const values = form.getValues() as Record<string, unknown>;
  let isApplied = false;

  for (const fieldError of apiError.fieldErrors) {
    const root = fieldError.path.split('.')[0];
    if (root && root in values) {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the root of the path was checked against the form values above
      form.setError(fieldError.path as Path<T>, {
        type: fieldError.code,
        message: translateFieldError(t, fieldError),
      });
      isApplied = true;
    }
  }
  if (!isApplied)
    form.setError('root.server', { type: apiError.code, message: translateError(t, apiError) });
}
