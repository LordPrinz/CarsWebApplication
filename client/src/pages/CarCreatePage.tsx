import { useNavigate } from 'react-router';
import CarForm from '../components/CarForm';
import { emptyCar, type CarFormValues } from '../models/car';
import { carService } from '../services/carService';

export default function CarCreatePage() {
  const navigate = useNavigate();

  async function handleSubmit(values: CarFormValues) {
    const created = await carService.create(values);
    navigate(`/cars/${created.id}`);
  }

  return (
    <section>
      <h1>Nowy samochód</h1>
      <CarForm
        initialValues={emptyCar}
        submitLabel="Dodaj"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/cars')}
      />
    </section>
  );
}
