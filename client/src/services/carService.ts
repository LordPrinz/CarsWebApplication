import type { Car, CarFormValues, CarImage, Equipment } from '../models/car';
import { http } from './http';

// Wyposażenie nie jest częścią CarRequest: backend ma do niego osobny endpoint.
function splitValues({ equipmentIds, ...carData }: CarFormValues) {
  return { carData, equipmentIds: equipmentIds.map(Number) };
}

export const carService = {
  getAll: (signal?: AbortSignal) => http.get<Car[]>('/api/cars', { signal }).then((r) => r.data),

  getById: (id: string, signal?: AbortSignal) =>
    http.get<Car>(`/api/cars/${id}`, { signal }).then((r) => r.data),

  getEquipment: (signal?: AbortSignal) =>
    http.get<Equipment[]>('/api/equipment', { signal }).then((r) => r.data),

  // Kontrakt API wymaga dwóch żądań: najpierw samochód, potem jego wyposażenie.
  // Gdy samochód powstał, a wyposażenia nie udało się zapisać, nie rzucamy błędu:
  // ponowne wysłanie formularza utworzyłoby drugi samochód.
  async create(values: CarFormValues): Promise<{ car: Car; equipmentFailed: boolean }> {
    const { carData, equipmentIds } = splitValues(values);
    const car = await http.post<Car>('/api/cars', carData).then((r) => r.data);
    try {
      await carService.setEquipment(car.id, equipmentIds);
      return { car, equipmentFailed: false };
    } catch {
      return { car, equipmentFailed: true };
    }
  },

  async update(id: string, values: CarFormValues): Promise<void> {
    const { carData, equipmentIds } = splitValues(values);
    await http.put<void>(`/api/cars/${id}`, { ...carData, id });
    await carService.setEquipment(id, equipmentIds);
  },

  remove: (id: string) => http.delete<void>(`/api/cars/${id}`).then(() => undefined),

  setEquipment: (carId: string, equipmentIds: number[]) =>
    http.put<void>(`/api/cars/${carId}/equipment`, { equipmentIds }).then(() => undefined),

  // Nazwa pola "file" odpowiada parametrowi IFormFile file w kontrolerze.
  uploadImage(carId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return http.post<CarImage>(`/api/cars/${carId}/images`, formData).then((r) => r.data);
  },

  removeImage: (carId: string, imageId: string) =>
    http.delete<void>(`/api/cars/${carId}/images/${imageId}`).then(() => undefined),
};
