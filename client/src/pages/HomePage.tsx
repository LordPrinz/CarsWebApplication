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
      <div className="d-flex flex-wrap gap-2">
        {user ? (
          <>
            <Link to="/cars" className="btn btn-primary">
              Przejdź do listy samochodów
            </Link>
            <Link to="/cars/new" className="btn btn-outline-secondary">
              Dodaj samochód
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-primary">
              Zaloguj się
            </Link>
            <Link to="/register" className="btn btn-outline-secondary">
              Załóż konto
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
