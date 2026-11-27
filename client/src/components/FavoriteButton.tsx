import { useFavorites } from '../store/uiStore';

export default function FavoriteButton({ carId }: { carId: string }) {
  const { ids, toggle } = useFavorites();
  const isFavorite = ids.includes(carId);

  return (
    <button
      type="button"
      className={`btn ${isFavorite ? 'btn-warning' : 'btn-outline-warning'}`}
      aria-pressed={isFavorite}
      onClick={() => toggle(carId)}
    >
      {isFavorite ? '★ Ulubiony' : '☆ Dodaj do ulubionych'}
    </button>
  );
}
