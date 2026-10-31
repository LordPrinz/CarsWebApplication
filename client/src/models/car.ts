// Wartości liczbowe odpowiadają enumom FuelType i BodyType w Cars.Domain,
// więc w kolejnych laboratoriach klient może przejść na prawdziwe API bez zmian w modelu.
export const fuelTypes = ['Benzyna', 'Diesel', 'Hybryda', 'Elektryczny', 'LPG'] as const;
export const bodyTypes = ['Sedan', 'Hatchback', 'Kombi', 'SUV', 'Coupe', 'Kabriolet', 'Van'] as const;

export interface Car {
  id: string;
  brand: string;
  model: string;
  doorsNumber: number;
  luggageCapacity: number;
  engineCapacity: number;
  fuelType: number;
  productionDate: string;
  averageFuelConsumption: number;
  bodyType: number;
}

export type CarFormValues = Omit<Car, 'id'>;

export const emptyCar: CarFormValues = {
  brand: '',
  model: '',
  doorsNumber: 5,
  luggageCapacity: 0,
  engineCapacity: 0,
  fuelType: 0,
  productionDate: '',
  averageFuelConsumption: 0,
  bodyType: 0,
};
