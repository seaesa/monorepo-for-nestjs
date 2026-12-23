'use client';

import { Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import {
  fromLocalDateTimeInput,
  setServerErrors,
  toLocalDateTimeInput,
  useCreateTaskMutation,
  useZodForm,
} from '@repo/client';
import { createTaskSchema } from '@repo/contracts';

import { FormError } from '@/components/form/form-error';
import { TextField } from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function TaskCreateForm() {
  const { t } = useTranslation('tasks');
  const form = useZodForm(createTaskSchema, { defaultValues: { title: '', dueAt: null } });
  const create = useCreateTaskMutation();

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(values, {
      onSuccess: () => {
        form.reset();
        toast.success(t('added'));
      },
      onError: (error) => setServerErrors(form, error),
    }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-wrap items-start gap-2">
      <div className="min-w-48 flex-1">
        <TextField
          form={form}
          name="title"
          placeholder={t('placeholder')}
          aria-label={t('fields.title')}
        />
      </div>
      <Controller
        control={form.control}
        name="dueAt"
        render={({ field }) => (
          <Input
            type="datetime-local"
            className="w-auto"
            aria-label={t('fields.dueAt')}
            value={toLocalDateTimeInput(field.value)}
            onChange={(event) => field.onChange(fromLocalDateTimeInput(event.target.value))}
          />
        )}
      />
      <Button type="submit" disabled={create.isPending}>
        {t('add')}
      </Button>
      <div className="basis-full empty:hidden">
        <FormError form={form} />
      </div>
    </form>
  );
}
