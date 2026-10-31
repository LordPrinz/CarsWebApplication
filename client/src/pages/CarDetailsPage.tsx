import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import StatusMessage from '../components/StatusMessage';
import { useCar } from '../hooks/useCar';
import { bodyTypes, fuelTypes } from '../models/car';
import { carService, errorMessage } from '../services/carService';

export default function CarDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { car, loading, error } = useCar(id);
  const [deleting, setDeleting] = useState(false);

  if (loading) return <StatusMessage type="loading">Ładowanie samochodu…</StatusMessage>;
  if (error || !car)
    return (
      <>
        <StatusMessage type="error">{error}</StatusMessage>
        <Link to="/cars">Wróć do listy</Link>
      </>
    );

  async function handleDelete() {
    if (!car || !window.confirm(`Czy na pewno usunąć ${car.brand} ${car.model}?`)) return;

    setDeleting(true);
    try {
      await carService.remove(car.id);
      navigate('/cars');
    } catch (err) {
      window.alert(`Nie udało się usunąć samochodu. ${errorMessage(err)}`);
      setDeleting(false);
    }
  }

  const rows: [string, string][] = [
    ['Marka', car.brand],
    ['Model', car.model],
    ['Data produkcji', new Date(car.productionDate).toLocaleDateString('pl-PL')],
    ['Rodzaj paliwa', fuelTypes[car.fuelType]],
    ['Typ nadwozia', bodyTypes[car.bodyType]],
    ['Liczba drzwi', String(car.doorsNumber)],
    ['Pojemność silnika', `${car.engineCapacity} cm³`],
    ['Pojemność bagażnika', `${car.luggageCapacity} l`],
    ['Średnie spalanie', `${car.averageFuelConsumption} l/100 km`],
  ];

  return (
    <section>
      <div className="page-header">
        <h1>
          {car.brand} {car.model}
        </h1>
      </div>

      <dl className="card details">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="actions">
        <Link to={`/cars/${car.id}/edit`} className="button primary">
          Edytuj
        </Link>
        <button className="button danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Usuwanie…' : 'Usuń'}
        </button>
        <Link to="/cars" className="button">
          Wróć do listy
        </Link>
      </div>
    </section>
  );
}
