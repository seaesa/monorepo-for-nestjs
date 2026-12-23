import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

interface SubmitButtonProps {
  isPending: boolean;
  label: string;
  /** What the button says while the form is being sent. */
  pendingLabel: string;
}

export function SubmitButton({ isPending, label, pendingLabel }: SubmitButtonProps) {
  return (
    <Button type="submit" disabled={isPending}>
      {isPending && <Spinner />}
      {isPending ? pendingLabel : label}
    </Button>
  );
}
