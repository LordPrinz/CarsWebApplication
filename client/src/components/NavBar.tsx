import { NavLink } from 'react-router';

export default function NavBar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        Cars Client
      </NavLink>
      <nav>
        <NavLink to="/" end>
          Start
        </NavLink>
        <NavLink to="/cars" end>
          Samochody
        </NavLink>
        <NavLink to="/cars/new">Dodaj samochód</NavLink>
      </nav>
    </header>
  );
}
