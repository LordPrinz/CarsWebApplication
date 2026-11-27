import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="home">
      <h1>404</h1>
      <p>Nie ma takiej strony.</p>
      <Link to="/" className="btn btn-primary">
        Wróć na stronę główną
      </Link>
    </section>
  );
}
