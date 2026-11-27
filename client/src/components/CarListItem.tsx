import { Link } from 'react-router';
import FavoriteButton from './FavoriteButton';
import { bodyTypeLabels, fuelTypeLabels, type Car } from '../models/car';

interface Props {
  car: Car;
  canDelete: boolean;
  deleting: boolean;
  onDelete: (car: Car) => void;
}

export default function CarListItem({ car, canDelete, deleting, onDelete }: Props) {
  return (
    <li className="card card-body flex-row flex-wrap align-items-center justify-content-between gap-3">
      <div>
        <h2 className="h5 mb-1">
          {car.brand} {car.model}
        </h2>
        <p className="text-body-secondary mb-0">
          {new Date(car.productionDate).getFullYear()} · {fuelTypeLabels[car.fuelType]} ·{' '}
          {bodyTypeLabels[car.bodyType]}
        </p>
      </div>
      <div className="d-flex flex-wrap gap-2">
        <FavoriteButton carId={car.id} />
        <Link to={`/cars/${car.id}`} className="btn btn-outline-secondary">
          Szczegóły
        </Link>
        <Link to={`/cars/${car.id}/edit`} className="btn btn-outline-secondary">
          Edytuj
        </Link>
        {canDelete && (
          <button className="btn btn-outline-danger" disabled={deleting} onClick={() => onDelete(car)}>
            {deleting ? 'Usuwanie…' : 'Usuń'}
          </button>
        )}
      </div>
    </li>
  );
}
