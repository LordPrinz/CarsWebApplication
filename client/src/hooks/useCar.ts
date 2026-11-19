import { useEffect, useState } from 'react';
import type { Car } from '../models/car';
import { carService } from '../services/carService';
import { errorMessage, isCanceled } from '../services/http';

interface Result {
  id: string;
  car: Car | null;
  error: string | null;
}

export function useCar(id: string | undefined) {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    carService
      .getById(id, controller.signal)
      .then((car) => setResult({ id, car, error: null }))
      .catch((err) => {
        if (!isCanceled(err)) setResult({ id, car: null, error: errorMessage(err) });
      });

    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : null;

  return {
    car: current?.car ?? null,
    error: current?.error ?? null,
    loading: id !== undefined && current === null,
  };
}
