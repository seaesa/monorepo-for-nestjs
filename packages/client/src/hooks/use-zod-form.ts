import { zodResolver } from '@hookform/resolvers/zod';
import type { TFunction } from 'i18next';
import {
  type FieldErrors,
  type FieldValues,
  type Resolver,
  useForm,
  type UseFormProps,
  type UseFormReturn,
} from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { z } from 'zod';

import { translateValidationMessage } from '@repo/i18n';

/** Contract schemas carry `ValidationMessage` keys as custom messages; show them as text. */
function translateErrors(errors: FieldErrors, t: TFunction): void {
  for (const value of Object.values(errors)) {
    if (!value || typeof value !== 'object') continue;
    if (typeof value.message === 'string') {
      value.message = translateValidationMessage(t, value.message);
      // A field's error also holds `ref`, its DOM element, whose links never end.
      continue;
    }
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- nested react-hook-form errors share the FieldErrors shape
    translateErrors(value as FieldErrors, t);
  }
}

/**
 * `useForm` pre-wired with the contract's zod schema — the same schema the API validates with.
 * Messages come out in the active language.
 * @example const form = useZodForm(loginSchema, { defaultValues: { email: '', password: '' } });
 */
export function useZodForm<TSchema extends z.ZodType<FieldValues, FieldValues>>(
  schema: TSchema,
  options?: Omit<UseFormProps<z.input<TSchema>, unknown, z.output<TSchema>>, 'resolver'>,
): UseFormReturn<z.input<TSchema>, unknown, z.output<TSchema>> {
  const { t } = useTranslation();
  const validate: Resolver<z.input<TSchema>, unknown, z.output<TSchema>> = zodResolver(
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- zodResolver overloads cannot infer a generic schema
    schema as never,
  );
  const resolver: typeof validate = async (...args) => {
    const result = await validate(...args);
    translateErrors(result.errors, t);
    return result;
  };
  return useForm<z.input<TSchema>, unknown, z.output<TSchema>>({ ...options, resolver });
}
