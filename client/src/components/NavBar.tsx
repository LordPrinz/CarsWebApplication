import { Link, NavLink, useNavigate } from 'react-router';
import { selectIsAdmin, useAuthStore } from '../store/authStore';
import { useFavorites, useUiStore } from '../store/uiStore';

export default function NavBar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAdmin = useAuthStore(selectIsAdmin);
  const logout = useAuthStore((state) => state.logout);
  const favoritesCount = useFavorites().ids.length;
  const setOnlyFavorites = useUiStore((state) => state.setOnlyFavorites);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        Cars Client
      </NavLink>
      <nav>
        <NavLink to="/" end>
          Start
        </NavLink>
        {user ? (
          <>
            <NavLink to="/cars" end>
              Samochody
            </NavLink>
            <NavLink to="/cars/new">Dodaj samochód</NavLink>
            <Link
              to="/cars"
              className="favorites-link"
              aria-label={`Ulubione: ${favoritesCount}`}
              onClick={() => setOnlyFavorites(true)}
            >
              ★ Ulubione <span className="badge">{favoritesCount}</span>
            </Link>
            <span className="user-info">
              {user.userName}
              {isAdmin && <span className="role-badge">Admin</span>}
            </span>
            <button type="button" className="nav-button" onClick={handleLogout}>
              Wyloguj
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Zaloguj</NavLink>
            <NavLink to="/register">Zarejestruj</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
