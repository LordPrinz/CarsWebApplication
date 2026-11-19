import { Link } from 'react-router';
import { useAuthStore } from '../store/authStore';

export default function HomePage() {
  const user = useAuthStore((state) => state.user);

  return (
    <section className="home">
      <h1>Cars Client</h1>
      <p>
        Aplikacja do przeglądania i zarządzania listą samochodów. Dostęp do listy wymaga
        zalogowania.
      </p>
      <div className="actions">
        {user ? (
          <>
            <Link to="/cars" className="button primary">
              Przejdź do listy samochodów
            </Link>
            <Link to="/cars/new" className="button">
              Dodaj samochód
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className="button primary">
              Zaloguj się
            </Link>
            <Link to="/register" className="button">
              Załóż konto
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
