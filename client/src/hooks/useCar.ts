import { useEffect, useState } from 'react';
import type { Car } from '../models/car';
import { carService, errorMessage } from '../services/carService';

interface Result {
  id: string;
  car: Car | null;
  error: string | null;
}

// Wspólne pobieranie jednego samochodu dla widoku szczegółów i edycji.
// Wynik pamięta, dla jakiego id został pobrany, więc "loading" wynika z porównania
// z aktualnym id i nie trzeba go ustawiać ręcznie przy zmianie adresu.
export function useCar(id: string | undefined) {
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    carService
      .getById(id, controller.signal)
      .then((car) => setResult({ id, car, error: null }))
      .catch((err) => {
        if (!controller.signal.aborted) setResult({ id, car: null, error: errorMessage(err) });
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
