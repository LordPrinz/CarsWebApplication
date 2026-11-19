import type { Car, CarFormValues } from '../models/car';
import { http } from './http';

export const carService = {
  getAll: (signal?: AbortSignal) => http.get<Car[]>('/api/cars', { signal }).then((r) => r.data),

  getById: (id: string, signal?: AbortSignal) =>
    http.get<Car>(`/api/cars/${id}`, { signal }).then((r) => r.data),

  create: (car: CarFormValues) => http.post<Car>('/api/cars', car).then((r) => r.data),

  update: (id: string, car: CarFormValues) =>
    http.put<void>(`/api/cars/${id}`, { ...car, id }).then(() => undefined),

  remove: (id: string) => http.delete<void>(`/api/cars/${id}`).then(() => undefined),
};
