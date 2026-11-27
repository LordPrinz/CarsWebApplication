import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import AuthForm from '../components/AuthForm';
import StatusMessage from '../components/StatusMessage';
import { authService } from '../services/authService';
import { useAuthStore } from '../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const sessionExpired = useAuthStore((state) => state.sessionExpired);
  const login = useAuthStore((state) => state.login);

  const from = (location.state as { from?: string } | null)?.from ?? '/cars';
  const registered = (location.state as { registered?: boolean } | null)?.registered;
  const passwordReset = (location.state as { passwordReset?: boolean } | null)?.passwordReset;

  if (user) return <Navigate to="/cars" replace />;

  return (
    <section className="auth-page">
      <h1>Logowanie</h1>
      {sessionExpired && (
        <StatusMessage type="error">Sesja wygasła. Zaloguj się ponownie.</StatusMessage>
      )}
      {registered && (
        <StatusMessage type="loading">
          Konto zostało utworzone. Kliknij link z wiadomości e-mail, aby potwierdzić adres.
        </StatusMessage>
      )}
      {passwordReset && (
        <StatusMessage type="loading">Hasło zostało zmienione. Możesz się zalogować.</StatusMessage>
      )}
      <AuthForm
        submitLabel="Zaloguj"
        fields={[
          { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' },
          { name: 'password', label: 'Hasło', type: 'password', autoComplete: 'current-password' },
        ]}
        validate={(v) => (!v.email || !v.password ? 'Podaj e-mail i hasło.' : null)}
        onSubmit={async (v) => {
          login(await authService.login({ email: v.email, password: v.password }));
          navigate(from, { replace: true });
        }}
      >
        <p className="text-body-secondary">
          <Link to="/forgot-password">Nie pamiętam hasła</Link> · <Link to="/register">Załóż konto</Link>
        </p>
      </AuthForm>
    </section>
  );
}
