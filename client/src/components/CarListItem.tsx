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
    <li className="card car-item">
      <div>
        <h3>
          {car.brand} {car.model}
        </h3>
        <p className="muted">
          {new Date(car.productionDate).getFullYear()} · {fuelTypeLabels[car.fuelType]} ·{' '}
          {bodyTypeLabels[car.bodyType]}
        </p>
      </div>
      <div className="actions">
        <FavoriteButton carId={car.id} />
        <Link to={`/cars/${car.id}`} className="button">
          Szczegóły
        </Link>
        <Link to={`/cars/${car.id}/edit`} className="button">
          Edytuj
        </Link>
        {canDelete && (
          <button className="button danger" disabled={deleting} onClick={() => onDelete(car)}>
            {deleting ? 'Usuwanie…' : 'Usuń'}
          </button>
        )}
      </div>
    </li>
  );
}
