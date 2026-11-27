// Centralne klucze zapytań: jedno miejsce ogranicza literówki i ułatwia inwalidację cache.
export const queryKeys = {
  cars: ['cars'] as const,
  car: (id: string) => ['car', id] as const,
  equipment: ['equipment'] as const,
};
