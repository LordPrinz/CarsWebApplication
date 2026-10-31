import type { Car, CarFormValues } from '../models/car';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const CARS_URL = `${API_URL}/cars`;

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, statusText: string) {
    super(`Serwer zwrócił błąd ${status} (${statusText}).`);
    this.status = status;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });

  if (!response.ok) throw new HttpError(response.status, response.statusText);

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const carService = {
  getAll: (signal?: AbortSignal) => request<Car[]>(CARS_URL, { signal }),

  getById: (id: string, signal?: AbortSignal) => request<Car>(`${CARS_URL}/${id}`, { signal }),

  create: (car: CarFormValues) =>
    request<Car>(CARS_URL, { method: 'POST', body: JSON.stringify(car) }),

  update: (id: string, car: CarFormValues) =>
    request<Car>(`${CARS_URL}/${id}`, { method: 'PUT', body: JSON.stringify({ ...car, id }) }),

  remove: (id: string) => request<void>(`${CARS_URL}/${id}`, { method: 'DELETE' }),
};

export function errorMessage(err: unknown): string {
  if (err instanceof HttpError && err.status === 404) return 'Nie znaleziono samochodu.';
  if (err instanceof TypeError) return 'Brak połączenia z serwerem. Czy json-server jest uruchomiony?';
  return err instanceof Error ? err.message : 'Wystąpił nieznany błąd.';
}
