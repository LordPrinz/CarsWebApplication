import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import CarListItem from '../components/CarListItem';
import StatusMessage from '../components/StatusMessage';
import type { Car } from '../models/car';
import { carService, errorMessage } from '../services/carService';

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filtr trzymany w adresie (?q=...), więc przetrwa odświeżenie i powrót ze szczegółów.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  useEffect(() => {
    const controller = new AbortController();

    carService
      .getAll(controller.signal)
      .then(setCars)
      .catch((err) => {
        if (!controller.signal.aborted) setError(errorMessage(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const filteredCars = useMemo(() => {
    const phrase = query.trim().toLowerCase();
    if (!phrase) return cars;
    return cars.filter((car) => `${car.brand} ${car.model}`.toLowerCase().includes(phrase));
  }, [cars, query]);

  async function handleDelete(car: Car) {
    if (!window.confirm(`Czy na pewno usunąć ${car.brand} ${car.model}?`)) return;

    setDeletingId(car.id);
    try {
      await carService.remove(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
    } catch (err) {
      window.alert(`Nie udało się usunąć samochodu. ${errorMessage(err)}`);
    } finally {
      setDeletingId(null);
    }
  }

  function handleQueryChange(value: string) {
    setSearchParams(value ? { q: value } : {}, { replace: true });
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
        placeholder="Filtruj po marce lub modelu…"
        value={query}
        onChange={(e) => handleQueryChange(e.target.value)}
        aria-label="Filtruj po marce lub modelu"
      />

      {loading && <StatusMessage type="loading">Ładowanie samochodów…</StatusMessage>}
      {error && <StatusMessage type="error">Nie udało się pobrać listy. {error}</StatusMessage>}

      {!loading && !error && cars.length === 0 && (
        <StatusMessage type="empty">
          Brak samochodów. <Link to="/cars/new">Dodaj pierwszy samochód</Link>.
        </StatusMessage>
      )}

      {!loading && !error && cars.length > 0 && filteredCars.length === 0 && (
        <StatusMessage type="empty">Brak samochodów pasujących do „{query}”.</StatusMessage>
      )}

      {filteredCars.length > 0 && (
        <ul className="car-list">
          {filteredCars.map((car) => (
            <CarListItem
              key={car.id}
              car={car}
              deleting={deletingId === car.id}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
