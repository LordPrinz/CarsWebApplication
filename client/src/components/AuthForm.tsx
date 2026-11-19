import { useState, type ReactNode, type SubmitEvent } from 'react';
import { errorMessage } from '../services/http';

export interface AuthField {
  name: string;
  label: string;
  type: 'email' | 'text' | 'password';
  autoComplete?: string;
}

interface Props {
  fields: AuthField[];
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  validate?: (values: Record<string, string>) => string | null;
  children?: ReactNode;
}

/** Wspólny formularz dla logowania, rejestracji, odzyskiwania i zmiany hasła. */
export default function AuthForm({ fields, submitLabel, onSubmit, validate, children }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, ''])),
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationError = validate?.(values) ?? null;
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form className="card auth-form" onSubmit={handleSubmit} noValidate>
      {fields.map((field) => (
        <label className="field" key={field.name}>
          <span>{field.label}</span>
          <input
            name={field.name}
            type={field.type}
            autoComplete={field.autoComplete}
            value={values[field.name]}
            onChange={(e) => setValues((prev) => ({ ...prev, [field.name]: e.target.value }))}
          />
        </label>
      ))}

      {error && (
        <p className="status status-error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="button primary" disabled={submitting}>
        {submitting ? 'Proszę czekać…' : submitLabel}
      </button>
      {children}
    </form>
  );
}
