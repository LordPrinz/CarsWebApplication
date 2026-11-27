import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import CarPhotoUpload from '../components/CarPhotoUpload';
import FavoriteButton from '../components/FavoriteButton';
import StatusMessage from '../components/StatusMessage';
import { bodyTypeLabels, fuelTypeLabels } from '../models/car';
import { queryKeys } from '../queries/queryKeys';
import { carService } from '../services/carService';
import { errorMessage } from '../services/http';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { useFavorites } from '../store/uiStore';

export default function CarDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { remove: removeFavorite } = useFavorites();
  const isAdmin = useAuthStore(selectIsAdmin);

  const {
    data: car,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.car(id),
    queryFn: ({ signal }) => carService.getById(id, signal),
    enabled: Boolean(id),
  });

  const deleteCarMutation = useMutation({
    mutationFn: () => carService.remove(id),
    onSuccess: () => {
      removeFavorite(id);
      queryClient.removeQueries({ queryKey: queryKeys.car(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.cars });
      navigate('/cars');
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: (imageId: string) => carService.removeImage(id, imageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.car(id) }),
  });

  if (isPending) return <StatusMessage type="loading">Ładowanie samochodu…</StatusMessage>;
  if (isError)
    return (
      <>
        <StatusMessage type="error">{errorMessage(error)}</StatusMessage>
        <Link to="/cars">Wróć do listy</Link>
      </>
    );

  function handleDeleteCar() {
    if (!window.confirm(`Czy na pewno usunąć ${car!.brand} ${car!.model}?`)) return;
    deleteCarMutation.mutate();
  }

  function handleDeleteImage(imageId: string) {
    if (!window.confirm('Czy na pewno usunąć to zdjęcie?')) return;
    deleteImageMutation.mutate(imageId);
  }

  // Backend zwraca zdjęcie główne jako pierwsze, ale szukamy go jawnie.
  const mainImage = car.images.find((image) => image.isMain) ?? car.images[0];
  const alt = `${car.brand} ${car.model}`;

  const rows: [string, string][] = [
    ['Marka', car.brand],
    ['Model', car.model],
    ['Data produkcji', new Date(car.productionDate).toLocaleDateString('pl-PL')],
    ['Rodzaj paliwa', fuelTypeLabels[car.fuelType]],
    ['Typ nadwozia', bodyTypeLabels[car.bodyType]],
    ['Liczba drzwi', String(car.doorsNumber)],
    ['Pojemność silnika', `${car.engineCapacity} cm³`],
    ['Pojemność bagażnika', `${car.luggageCapacity} l`],
    ['Średnie spalanie', `${car.averageFuelConsumption} l/100 km`],
  ];

  return (
    <section>
      <h1 className="mb-3">{alt}</h1>

      {deleteCarMutation.isError && (
        <StatusMessage type="error">
          Nie udało się usunąć samochodu. {errorMessage(deleteCarMutation.error)}
        </StatusMessage>
      )}
      {deleteImageMutation.isError && (
        <StatusMessage type="error">
          Nie udało się usunąć zdjęcia. {errorMessage(deleteImageMutation.error)}
        </StatusMessage>
      )}

      {mainImage ? (
        <img
          className="img-fluid rounded shadow-sm mb-4 w-100 object-fit-cover"
          style={{ maxHeight: 420 }}
          src={mainImage.url}
          alt={alt}
        />
      ) : (
        <div className="border rounded p-5 text-center text-body-secondary mb-4">Brak zdjęcia</div>
      )}

      <div className="card card-body mb-4">
        <h2 className="h5 mb-3">Dane samochodu</h2>
        <dl className="mb-0">
          {rows.map(([label, value]) => (
            <div className="row" key={label}>
              <dt className="col-sm-5 text-body-secondary fw-normal">{label}</dt>
              <dd className="col-sm-7 fw-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="card card-body mb-4">
        <h2 className="h5">Wyposażenie</h2>
        {car.equipment.length === 0 ? (
          <p className="mb-0">Brak przypisanego wyposażenia.</p>
        ) : (
          <div className="d-flex flex-wrap gap-2">
            {car.equipment.map((item) => (
              <span className="badge text-bg-secondary" key={item.id}>
                {item.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="card card-body mb-4">
        <h2 className="h5 mb-3">Galeria zdjęć</h2>
        {car.images.length === 0 ? (
          <p className="mb-0">Brak zdjęć samochodu.</p>
        ) : (
          <div className="row g-3">
            {car.images.map((image) => (
              <div className="col-6 col-md-4 col-lg-3" key={image.id}>
                <div className="card h-100">
                  <img
                    className="card-img-top object-fit-cover"
                    style={{ height: 150 }}
                    src={image.url}
                    alt={`Zdjęcie ${alt}`}
                  />
                  {(image.isMain || isAdmin) && (
                    <div className="card-body p-2">
                      {image.isMain && <span className="badge text-bg-primary mb-2">Główne</span>}
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger w-100"
                          disabled={deleteImageMutation.isPending}
                          onClick={() => handleDeleteImage(image.id)}
                        >
                          Usuń
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CarPhotoUpload carId={car.id} />

      <div className="d-flex flex-wrap gap-2">
        <FavoriteButton carId={car.id} />
        <Link to={`/cars/${car.id}/edit`} className="btn btn-primary">
          Edytuj
        </Link>
        {isAdmin && (
          <button
            className="btn btn-outline-danger"
            onClick={handleDeleteCar}
            disabled={deleteCarMutation.isPending}
          >
            {deleteCarMutation.isPending ? 'Usuwanie…' : 'Usuń'}
          </button>
        )}
        <Link to="/cars" className="btn btn-outline-secondary">
          Wróć do listy
        </Link>
      </div>
    </section>
  );
}
