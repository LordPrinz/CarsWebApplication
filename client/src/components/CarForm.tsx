import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { bodyTypes, fuelTypes, type CarFormValues } from '../models/car';

// Pola formularza trzymamy jako tekst, żeby użytkownik mógł wyczyścić pole liczbowe.
type FormState = Record<keyof CarFormValues, string>;
type FormErrors = Partial<Record<keyof CarFormValues, string>>;

interface Props {
  initialValues: CarFormValues;
  submitLabel: string;
  onSubmit: (values: CarFormValues) => Promise<void>;
  onCancel: () => void;
}

function toFormState(car: CarFormValues): FormState {
  return {
    brand: car.brand,
    model: car.model,
    doorsNumber: String(car.doorsNumber),
    luggageCapacity: String(car.luggageCapacity),
    engineCapacity: String(car.engineCapacity),
    fuelType: String(car.fuelType),
    productionDate: car.productionDate.slice(0, 10),
    averageFuelConsumption: String(car.averageFuelConsumption),
    bodyType: String(car.bodyType),
  };
}

function toCar(form: FormState): CarFormValues {
  return {
    brand: form.brand.trim(),
    model: form.model.trim(),
    doorsNumber: Number(form.doorsNumber),
    luggageCapacity: Number(form.luggageCapacity),
    engineCapacity: Number(form.engineCapacity),
    fuelType: Number(form.fuelType),
    productionDate: form.productionDate,
    averageFuelConsumption: Number(form.averageFuelConsumption),
    bodyType: Number(form.bodyType),
  };
}

// Te same reguły co w CarValidator po stronie API (laboratorium 2).
function validate(form: FormState): FormErrors {
  const car = toCar(form);
  const errors: FormErrors = {};
  const today = new Date().toISOString().slice(0, 10);

  if (!car.brand) errors.brand = 'Podaj markę.';
  if (!car.model) errors.model = 'Podaj model.';
  if (!Number.isInteger(car.doorsNumber) || car.doorsNumber < 2 || car.doorsNumber > 5)
    errors.doorsNumber = 'Liczba drzwi musi być od 2 do 5.';
  if (form.luggageCapacity === '' || car.luggageCapacity < 0)
    errors.luggageCapacity = 'Pojemność bagażnika nie może być ujemna.';
  if (!(car.engineCapacity > 0)) errors.engineCapacity = 'Pojemność silnika musi być większa od 0.';
  if (!car.productionDate) errors.productionDate = 'Podaj datę produkcji.';
  else if (car.productionDate > today)
    errors.productionDate = 'Data produkcji nie może być z przyszłości.';
  if (!(car.averageFuelConsumption > 0))
    errors.averageFuelConsumption = 'Średnie spalanie musi być większe od 0.';

  return errors;
}

export default function CarForm({ initialValues, submitLabel, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<FormState>(() => toFormState(initialValues));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(toCar(form));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Nie udało się zapisać samochodu.');
      setSubmitting(false);
    }
  }

  const field = (name: keyof FormState, label: string, props: Record<string, string> = {}) => (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        value={form[name]}
        onChange={handleChange}
        aria-invalid={Boolean(errors[name])}
        {...props}
      />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  return (
    <form className="card car-form" onSubmit={handleSubmit} noValidate>
      {field('brand', 'Marka')}
      {field('model', 'Model')}
      {field('doorsNumber', 'Liczba drzwi', { type: 'number', min: '2', max: '5' })}
      {field('luggageCapacity', 'Pojemność bagażnika [l]', { type: 'number', min: '0' })}
      {field('engineCapacity', 'Pojemność silnika [cm³]', { type: 'number', min: '1' })}
      {field('averageFuelConsumption', 'Średnie spalanie [l/100 km]', {
        type: 'number',
        min: '0',
        step: '0.1',
      })}
      {field('productionDate', 'Data produkcji', { type: 'date' })}

      <label className="field">
        <span>Rodzaj paliwa</span>
        <select name="fuelType" value={form.fuelType} onChange={handleChange}>
          {fuelTypes.map((label, value) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Typ nadwozia</span>
        <select name="bodyType" value={form.bodyType} onChange={handleChange}>
          {bodyTypes.map((label, value) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      {submitError && <p className="status status-error full-width">{submitError}</p>}

      <div className="actions full-width">
        <button type="submit" className="button primary" disabled={submitting}>
          {submitting ? 'Zapisywanie…' : submitLabel}
        </button>
        <button type="button" className="button" onClick={onCancel} disabled={submitting}>
          Anuluj
        </button>
      </div>
    </form>
  );
}
