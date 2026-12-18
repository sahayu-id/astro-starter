import type { HTMLAttributes } from 'astro/types';

export interface FieldProps {
  id: string;
  label: string;
  description?: string;
  error?: string;
}

type FeedbackProps = Pick<FieldProps, 'id' | 'description' | 'error'> &
  Pick<HTMLAttributes<'input'>, 'aria-describedby' | 'aria-invalid'>;

export function fieldFeedback({
  id,
  description,
  error,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
}: FeedbackProps) {
  const hint = description
    ? { id: `${id}-description`, text: description }
    : undefined;
  const problem = error ? { id: `${id}-error`, text: error } : undefined;
  const references = [describedBy, hint?.id, problem?.id]
    .filter(Boolean)
    .join(' ');

  return {
    hint,
    problem,
    attributes: {
      'aria-describedby': references || undefined,
      'aria-invalid': problem ? true : invalid,
    },
  };
}
