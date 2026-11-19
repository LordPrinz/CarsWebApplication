export const fuelTypeLabels = {
  Petrol: 'Benzyna',
  Diesel: 'Diesel',
  Hybrid: 'Hybryda',
  Electric: 'Elektryczny',
  LPG: 'LPG',
} as const;

export const bodyTypeLabels = {
  Sedan: 'Sedan',
  Hatchback: 'Hatchback',
  Combi: 'Kombi',
  SUV: 'SUV',
  Coupe: 'Coupe',
  Convertible: 'Kabriolet',
  Van: 'Van',
} as const;

export type FuelType = keyof typeof fuelTypeLabels;
export type BodyType = keyof typeof bodyTypeLabels;

export const fuelTypes = Object.keys(fuelTypeLabels) as FuelType[];
export const bodyTypes = Object.keys(bodyTypeLabels) as BodyType[];

export interface Car {
  id: string;
  brand: string;
  model: string;
  doorsNumber: number;
  luggageCapacity: number;
  engineCapacity: number;
  fuelType: FuelType;
  productionDate: string;
  averageFuelConsumption: number;
  bodyType: BodyType;
}

export type CarFormValues = Omit<Car, 'id'>;

export const emptyCar: CarFormValues = {
  brand: '',
  model: '',
  doorsNumber: 5,
  luggageCapacity: 0,
  engineCapacity: 0,
  fuelType: 'Petrol',
  productionDate: '',
  averageFuelConsumption: 0,
  bodyType: 'Sedan',
};
