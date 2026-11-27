import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import CarForm from '../components/CarForm';
import StatusMessage from '../components/StatusMessage';
import type { Car, CarFormValues } from '../models/car';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';
import { errorMessage } from '../services/http';

// Formularz potrzebuje daty w formacie yyyy-MM-dd i samych identyfikatorów wyposażenia.
function toFormValues(car: Car): CarFormValues {
  return {
    brand: car.brand,
    model: car.model,
    doorsNumber: car.doorsNumber,
    luggageCapacity: car.luggageCapacity,
    engineCapacity: car.engineCapacity,
    fuelType: car.fuelType,
    productionDate: car.productionDate.slice(0, 10),
    averageFuelConsumption: car.averageFuelConsumption,
    bodyType: car.bodyType,
    equipmentIds: car.equipment.map((item) => String(item.id)),
  };
}

export default function CarEditPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    data: car,
    dataUpdatedAt,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.car(id),
    queryFn: ({ signal }) => carService.getById(id, signal),
    enabled: Boolean(id),
  });

  const updateMutation = useMutation({
    mutationFn: (values: CarFormValues) => carService.update(id, values),
    // Także przy błędzie: PUT samochodu mógł się udać, a wyposażenia nie.
    // Czekamy na świeże dane, żeby szczegóły nie mignęły starą wersją.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.cars }),
        queryClient.invalidateQueries({ queryKey: queryKeys.car(id) }),
      ]),
    onSuccess: () => navigate(`/cars/${id}`),
  });

  if (isPending) return <StatusMessage type="loading">Ładowanie samochodu…</StatusMessage>;
  if (isError)
    return (
      <>
        <StatusMessage type="error">{errorMessage(error)}</StatusMessage>
        <Link to="/cars">Wróć do listy</Link>
      </>
    );

  // Formularz powstaje dopiero po pobraniu auta. Klucz zależy od czasu odpowiedzi,
  // więc świeższe dane z serwera ponownie wypełnią formularz (zamiast reset()).
  return (
    <section>
      <h1>
        Edycja: {car.brand} {car.model}
      </h1>
      <CarForm
        key={dataUpdatedAt}
        defaultValues={toFormValues(car)}
        submitLabel="Zapisz zmiany"
        isPending={updateMutation.isPending}
        error={updateMutation.error}
        onSubmit={(values) => updateMutation.mutate(values)}
        onCancel={() => navigate(`/cars/${id}`)}
      />
    </section>
  );
}
