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

export interface Equipment {
  id: number;
  name: string;
}

export interface CarImage {
  id: string;
  url: string;
  originalFileName: string;
  contentType: string;
  size: number;
  isMain: boolean;
  uploadedAt: string;
}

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
  equipment: Equipment[];
  images: CarImage[];
}

/**
 * Dane formularza. Identyfikatory wyposażenia są tekstem, bo tak zwraca je
 * pole wyboru (checkbox); na liczby zamienia je dopiero serwis.
 */
export type CarFormValues = Omit<Car, 'id' | 'equipment' | 'images'> & {
  equipmentIds: string[];
};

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
  equipmentIds: [],
};
