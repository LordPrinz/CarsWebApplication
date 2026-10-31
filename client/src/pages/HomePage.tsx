import { Link } from 'react-router';

export default function HomePage() {
  return (
    <section className="home">
      <h1>Cars Client</h1>
      <p>
        Aplikacja do przeglądania i zarządzania listą samochodów. Dane udostępnia lokalny
        serwer json-server.
      </p>
      <div className="actions">
        <Link to="/cars" className="button primary">
          Przejdź do listy samochodów
        </Link>
        <Link to="/cars/new" className="button">
          Dodaj samochód
        </Link>
      </div>
    </section>
  );
}
