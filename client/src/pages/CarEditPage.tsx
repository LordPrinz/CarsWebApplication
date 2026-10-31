import { Link, useNavigate, useParams } from 'react-router';
import CarForm from '../components/CarForm';
import StatusMessage from '../components/StatusMessage';
import { useCar } from '../hooks/useCar';
import type { CarFormValues } from '../models/car';
import { carService } from '../services/carService';

export default function CarEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { car, loading, error } = useCar(id);

  if (loading) return <StatusMessage type="loading">Ładowanie samochodu…</StatusMessage>;
  if (error || !car)
    return (
      <>
        <StatusMessage type="error">{error}</StatusMessage>
        <Link to="/cars">Wróć do listy</Link>
      </>
    );

  async function handleSubmit(values: CarFormValues) {
    await carService.update(car!.id, values);
    navigate(`/cars/${car!.id}`);
  }

  return (
    <section>
      <h1>
        Edycja: {car.brand} {car.model}
      </h1>
      <CarForm
        initialValues={car}
        submitLabel="Zapisz zmiany"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/cars/${car.id}`)}
      />
    </section>
  );
}
