import { useId } from 'react';
import { ErrorMessage } from './StatusMessage.jsx';

// A label, an input, and its error. `registration` is what react-hook-form's register() returns.
export default function FormField({ label, hint, error, registration, as: Input = 'input', className = '', ...props }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-bold">
        {label}
      </label>
      <Input
        id={id}
        className="field"
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...registration}
        {...props}
      />
      <div id={`${id}-note`} className="text-sm">
        <ErrorMessage className="mt-1.5">{error?.message}</ErrorMessage>
        {!error && hint && <p className="text-muted mt-1.5">{hint}</p>}
      </div>
    </div>
  );
}
