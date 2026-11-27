import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import CarForm from '../components/CarForm';
import { emptyCar } from '../models/car';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';

export default function CarCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: carService.create,
    // Lista aut w cache jest nieaktualna także wtedy, gdy zapis się nie udał.
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.cars }),
    // Jeśli nie zapisało się wyposażenie, przechodzimy do edycji, gdzie można je dodać.
    onSuccess: ({ car, equipmentFailed }) =>
      navigate(equipmentFailed ? `/cars/${car.id}/edit` : `/cars/${car.id}`),
  });

  return (
    <section>
      <h1>Nowy samochód</h1>
      <CarForm
        defaultValues={emptyCar}
        submitLabel="Dodaj"
        isPending={createMutation.isPending}
        error={createMutation.error}
        onSubmit={(values) => createMutation.mutate(values)}
        onCancel={() => navigate('/cars')}
      />
    </section>
  );
}
