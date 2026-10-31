import { Link } from 'react-router';
import { bodyTypes, fuelTypes, type Car } from '../models/car';

interface Props {
  car: Car;
  deleting: boolean;
  onDelete: (car: Car) => void;
}

export default function CarListItem({ car, deleting, onDelete }: Props) {
  return (
    <li className="card car-item">
      <div>
        <h3>
          {car.brand} {car.model}
        </h3>
        <p className="muted">
          {new Date(car.productionDate).getFullYear()} · {fuelTypes[car.fuelType]} ·{' '}
          {bodyTypes[car.bodyType]}
        </p>
      </div>
      <div className="actions">
        <Link to={`/cars/${car.id}`} className="button">
          Szczegóły
        </Link>
        <Link to={`/cars/${car.id}/edit`} className="button">
          Edytuj
        </Link>
        <button className="button danger" disabled={deleting} onClick={() => onDelete(car)}>
          {deleting ? 'Usuwanie…' : 'Usuń'}
        </button>
      </div>
    </li>
  );
}
