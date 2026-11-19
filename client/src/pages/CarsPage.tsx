import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import CarListItem from '../components/CarListItem';
import StatusMessage from '../components/StatusMessage';
import type { Car } from '../models/car';
import { carService } from '../services/carService';
import { errorMessage, isCanceled } from '../services/http';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { useFavorites, useUiStore } from '../store/uiStore';

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const searchQuery = useUiStore((state) => state.searchQuery);
  const onlyFavorites = useUiStore((state) => state.onlyFavorites);
  const { ids: favoriteIds, remove: removeFavorite } = useFavorites();
  const isAdmin = useAuthStore(selectIsAdmin);
  const setSearchQuery = useUiStore((state) => state.setSearchQuery);
  const setOnlyFavorites = useUiStore((state) => state.setOnlyFavorites);

  useEffect(() => {
    const controller = new AbortController();

    carService
      .getAll(controller.signal)
      .then(setCars)
      .catch((err) => {
        if (!isCanceled(err)) setError(errorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredCars = useMemo(() => {
    const phrase = searchQuery.trim().toLowerCase();
    return cars.filter(
      (car) =>
        (!onlyFavorites || favoriteIds.includes(car.id)) &&
        (!phrase || `${car.brand} ${car.model}`.toLowerCase().includes(phrase)),
    );
  }, [cars, searchQuery, onlyFavorites, favoriteIds]);

  async function handleDelete(car: Car) {
    if (!window.confirm(`Czy na pewno usunąć ${car.brand} ${car.model}?`)) return;

    setDeletingId(car.id);
    try {
      await carService.remove(car.id);
      removeFavorite(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
    } catch (err) {
      window.alert(`Nie udało się usunąć samochodu. ${errorMessage(err)}`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Samochody</h1>
        <Link to="/cars/new" className="button primary">
          Dodaj samochód
        </Link>
      </div>

      <input
        type="search"
        className="search"
        placeholder="Szukaj po marce lub modelu…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        aria-label="Szukaj po marce lub modelu"
      />

      <label className="checkbox">
        <input
          type="checkbox"
          checked={onlyFavorites}
          onChange={(e) => setOnlyFavorites(e.target.checked)}
        />
        Tylko ulubione ({favoriteIds.length})
      </label>

      {loading && <StatusMessage type="loading">Ładowanie samochodów…</StatusMessage>}
      {error && <StatusMessage type="error">Nie udało się pobrać listy. {error}</StatusMessage>}

      {!loading && !error && cars.length === 0 && (
        <StatusMessage type="empty">
          Brak samochodów. <Link to="/cars/new">Dodaj pierwszy samochód</Link>.
        </StatusMessage>
      )}

      {!loading && !error && cars.length > 0 && filteredCars.length === 0 && (
        <StatusMessage type="empty">Brak samochodów spełniających wybrane kryteria.</StatusMessage>
      )}

      {filteredCars.length > 0 && (
        <ul className="car-list">
          {filteredCars.map((car) => (
            <CarListItem
              key={car.id}
              car={car}
              canDelete={isAdmin}
              deleting={deletingId === car.id}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
