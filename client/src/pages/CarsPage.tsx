import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import CarListItem from '../components/CarListItem';
import StatusMessage from '../components/StatusMessage';
import type { Car } from '../models/car';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';
import { errorMessage } from '../services/http';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { useFavorites, useUiStore } from '../store/uiStore';

export default function CarsPage() {
  const queryClient = useQueryClient();

  // Dane serwerowe: TanStack Query odpowiada za dane, ładowanie, błąd i cache.
  const {
    data: cars = [],
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.cars,
    queryFn: ({ signal }) => carService.getAll(signal),
  });

  // Stan klienta: wyszukiwarka, filtr i ulubione zostają w Zustand.
  const searchQuery = useUiStore((state) => state.searchQuery);
  const onlyFavorites = useUiStore((state) => state.onlyFavorites);
  const setSearchQuery = useUiStore((state) => state.setSearchQuery);
  const setOnlyFavorites = useUiStore((state) => state.setOnlyFavorites);
  const { ids: favoriteIds, remove: removeFavorite } = useFavorites();
  const isAdmin = useAuthStore(selectIsAdmin);

  const deleteMutation = useMutation({
    mutationFn: carService.remove,
    onSuccess: (_data, deletedCarId) => {
      removeFavorite(deletedCarId);
      // Lista w cache jest nieaktualna, więc oznaczamy ją do ponownego pobrania.
      queryClient.invalidateQueries({ queryKey: queryKeys.cars });
    },
  });

  const filteredCars = useMemo(() => {
    const phrase = searchQuery.trim().toLowerCase();
    return cars.filter(
      (car) =>
        (!onlyFavorites || favoriteIds.includes(car.id)) &&
        (!phrase || `${car.brand} ${car.model}`.toLowerCase().includes(phrase)),
    );
  }, [cars, searchQuery, onlyFavorites, favoriteIds]);

  function handleDelete(car: Car) {
    if (!window.confirm(`Czy na pewno usunąć ${car.brand} ${car.model}?`)) return;
    deleteMutation.mutate(car.id);
  }

  return (
    <section>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h1 className="mb-0">Samochody</h1>
        <Link to="/cars/new" className="btn btn-primary">
          Dodaj samochód
        </Link>
      </div>

      <input
        type="search"
        className="form-control mb-3"
        placeholder="Szukaj po marce lub modelu…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Szukaj po marce lub modelu"
      />

      <div className="form-check mb-3">
        <input
          id="only-favorites"
          type="checkbox"
          className="form-check-input"
          checked={onlyFavorites}
          onChange={(e) => setOnlyFavorites(e.target.checked)}
        />
        <label className="form-check-label" htmlFor="only-favorites">
          Tylko ulubione ({favoriteIds.length})
        </label>
      </div>

      {deleteMutation.isError && (
        <StatusMessage type="error">
          Nie udało się usunąć samochodu. {errorMessage(deleteMutation.error)}
        </StatusMessage>
      )}

      {isPending && <StatusMessage type="loading">Ładowanie samochodów…</StatusMessage>}
      {isError && (
        <StatusMessage type="error">Nie udało się pobrać listy. {errorMessage(error)}</StatusMessage>
      )}

      {!isPending && !isError && cars.length === 0 && (
        <StatusMessage type="empty">
          Brak samochodów. <Link to="/cars/new">Dodaj pierwszy samochód</Link>.
        </StatusMessage>
      )}

      {!isPending && !isError && cars.length > 0 && filteredCars.length === 0 && (
        <StatusMessage type="empty">Brak samochodów spełniających wybrane kryteria.</StatusMessage>
      )}

      {filteredCars.length > 0 && (
        <>
          <p className="text-body-secondary">
            Wyświetlono: {filteredCars.length} z {cars.length}
          </p>
          <ul className="list-unstyled d-grid gap-3 p-0">
            {filteredCars.map((car) => (
              <CarListItem
                key={car.id}
                car={car}
                canDelete={isAdmin}
                deleting={deleteMutation.isPending && deleteMutation.variables === car.id}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
