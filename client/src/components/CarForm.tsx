import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import {
  bodyTypeLabels,
  bodyTypes,
  fuelTypeLabels,
  fuelTypes,
  type CarFormValues,
} from '../models/car';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';
import { errorMessage } from '../services/http';

interface Props {
  defaultValues: CarFormValues;
  submitLabel: string;
  isPending: boolean;
  error: unknown;
  onSubmit: (values: CarFormValues) => void;
  onCancel: () => void;
}

// Data lokalna (sv-SE daje format yyyy-MM-dd), żeby po północy nie liczyć jeszcze wczoraj.
const today = () => new Date().toLocaleDateString('sv-SE');

// Pole z jednym checkboxem zwraca pojedynczy tekst albo false zamiast tablicy.
function toIdList(value: unknown): string[] {
  if (Array.isArray(value)) return value;
  return typeof value === 'string' ? [value] : [];
}

/** Wspólny formularz dodawania i edycji samochodu (React Hook Form). */
export default function CarForm({
  defaultValues,
  submitLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CarFormValues>({ defaultValues });

  const {
    data: equipment = [],
    isPending: equipmentPending,
    isError: equipmentError,
    error: equipmentFetchError,
  } = useQuery({
    queryKey: queryKeys.equipment,
    queryFn: ({ signal }) => carService.getEquipment(signal),
  });

  const invalid = (name: keyof CarFormValues) => (errors[name] ? 'form-control is-invalid' : 'form-control');

  return (
    <form
      className="card card-body"
      noValidate
      onSubmit={handleSubmit((values) =>
        onSubmit({
          ...values,
          brand: values.brand.trim(),
          model: values.model.trim(),
          equipmentIds: toIdList(values.equipmentIds),
        }),
      )}
    >
      {error != null && (
        <p className="alert alert-danger" role="alert">
          Nie udało się zapisać samochodu. {errorMessage(error)}
        </p>
      )}

      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="brand">
            Marka
          </label>
          <input
            id="brand"
            className={invalid('brand')}
            {...register('brand', {
              validate: (v) => v.trim().length >= 2 || 'Marka musi mieć co najmniej 2 znaki.',
            })}
          />
          {errors.brand && <div className="invalid-feedback">{errors.brand.message}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="model">
            Model
          </label>
          <input
            id="model"
            className={invalid('model')}
            {...register('model', { validate: (v) => v.trim() !== '' || 'Podaj model.' })}
          />
          {errors.model && <div className="invalid-feedback">{errors.model.message}</div>}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="doorsNumber">
            Liczba drzwi
          </label>
          <input
            id="doorsNumber"
            type="number"
            className={invalid('doorsNumber')}
            {...register('doorsNumber', {
              valueAsNumber: true,
              required: 'Podaj liczbę drzwi.',
              min: { value: 2, message: 'Minimum 2 drzwi.' },
              max: { value: 5, message: 'Maksimum 5 drzwi.' },
              validate: (v) => Number.isInteger(v) || 'Liczba drzwi musi być całkowita.',
            })}
          />
          {errors.doorsNumber && (
            <div className="invalid-feedback">{errors.doorsNumber.message}</div>
          )}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="luggageCapacity">
            Pojemność bagażnika [l]
          </label>
          <input
            id="luggageCapacity"
            type="number"
            className={invalid('luggageCapacity')}
            {...register('luggageCapacity', {
              valueAsNumber: true,
              required: 'Podaj pojemność bagażnika.',
              min: { value: 0, message: 'Wartość nie może być ujemna.' },
              validate: (v) => Number.isInteger(v) || 'Podaj liczbę całkowitą.',
            })}
          />
          {errors.luggageCapacity && (
            <div className="invalid-feedback">{errors.luggageCapacity.message}</div>
          )}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="engineCapacity">
            Pojemność silnika [cm³]
          </label>
          <input
            id="engineCapacity"
            type="number"
            className={invalid('engineCapacity')}
            {...register('engineCapacity', {
              valueAsNumber: true,
              required: 'Podaj pojemność silnika.',
              min: { value: 1, message: 'Wartość musi być dodatnia.' },
              validate: (v) => Number.isInteger(v) || 'Podaj liczbę całkowitą.',
            })}
          />
          {errors.engineCapacity && (
            <div className="invalid-feedback">{errors.engineCapacity.message}</div>
          )}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="averageFuelConsumption">
            Średnie spalanie [l/100 km]
          </label>
          <input
            id="averageFuelConsumption"
            type="number"
            step="0.1"
            className={invalid('averageFuelConsumption')}
            {...register('averageFuelConsumption', {
              valueAsNumber: true,
              required: 'Podaj średnie spalanie.',
              min: { value: 0.1, message: 'Wartość musi być dodatnia.' },
            })}
          />
          {errors.averageFuelConsumption && (
            <div className="invalid-feedback">{errors.averageFuelConsumption.message}</div>
          )}
        </div>

        <div className="col-md-6">
          <label className="form-label" htmlFor="productionDate">
            Data produkcji
          </label>
          <input
            id="productionDate"
            type="date"
            className={invalid('productionDate')}
            {...register('productionDate', {
              required: 'Podaj datę produkcji.',
              validate: (v) => v <= today() || 'Data produkcji nie może być z przyszłości.',
            })}
          />
          {errors.productionDate && (
            <div className="invalid-feedback">{errors.productionDate.message}</div>
          )}
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="fuelType">
            Rodzaj paliwa
          </label>
          <select id="fuelType" className="form-select" {...register('fuelType')}>
            {fuelTypes.map((value) => (
              <option key={value} value={value}>
                {fuelTypeLabels[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label" htmlFor="bodyType">
            Typ nadwozia
          </label>
          <select id="bodyType" className="form-select" {...register('bodyType')}>
            {bodyTypes.map((value) => (
              <option key={value} value={value}>
                {bodyTypeLabels[value]}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="col-12">
          <legend className="form-label fs-6">Wyposażenie</legend>
          {equipmentPending && <p className="text-body-secondary">Ładowanie wyposażenia…</p>}
          {equipmentError && (
            <p className="text-danger">
              Nie udało się pobrać wyposażenia. {errorMessage(equipmentFetchError)}
            </p>
          )}
          <div className="row">
            {equipment.map((item) => (
              <div className="col-sm-6 col-md-4" key={item.id}>
                <label className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    value={String(item.id)}
                    {...register('equipmentIds')}
                  />
                  <span className="form-check-label">{item.name}</span>
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="d-flex gap-2 mt-4">
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? 'Zapisywanie…' : submitLabel}
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={onCancel}
          disabled={isPending}
        >
          Anuluj
        </button>
      </div>
    </form>
  );
}
