'use client';

import { ViewIcon, ViewOffSlashIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useState, type ReactNode } from 'react';
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

interface PasswordFieldProps<T extends FieldValues> {
  form: UseFormReturn<T, unknown, unknown>;
  name: Path<T>;
  label: string;
  autoComplete: 'current-password' | 'new-password';
  /** Beside the label, e.g. the link to reset a forgotten password. */
  labelAction?: ReactNode;
}

/** `TextField` for a password, with a button that shows what was typed. */
export function PasswordField<T extends FieldValues>({
  form,
  name,
  label,
  autoComplete,
  labelAction,
}: PasswordFieldProps<T>) {
  const { t } = useTranslation('auth');
  const [isVisible, setIsVisible] = useState(false);
  const error = form.getFieldState(name, form.formState).error;
  return (
    <Field data-invalid={Boolean(error)}>
      <div className="flex items-center justify-between gap-2">
        <FieldLabel htmlFor={name}>{label}</FieldLabel>
        {labelAction}
      </div>
      <InputGroup>
        <InputGroupInput
          id={name}
          type={isVisible ? 'text' : 'password'}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          {...form.register(name)}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-controls={name}
            aria-label={t(isVisible ? 'fields.hidePassword' : 'fields.showPassword')}
            onClick={() => setIsVisible((visible) => !visible)}
          >
            <HugeiconsIcon icon={isVisible ? ViewOffSlashIcon : ViewIcon} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldError errors={[error]} />
    </Field>
  );
}
