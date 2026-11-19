import { Link, useNavigate, useSearchParams } from 'react-router';
import AuthForm from '../components/AuthForm';
import StatusMessage from '../components/StatusMessage';
import { authService } from '../services/authService';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email');
  const token = params.get('token');

  if (!email || !token)
    return (
      <section className="auth-page">
        <h1>Nowe hasło</h1>
        <StatusMessage type="error">Link jest niekompletny.</StatusMessage>
        <Link to="/forgot-password">Poproś o nowy link</Link>
      </section>
    );

  return (
    <section className="auth-page">
      <h1>Nowe hasło</h1>
      <AuthForm
        submitLabel="Zmień hasło"
        fields={[
          { name: 'password', label: 'Nowe hasło', type: 'password', autoComplete: 'new-password' },
          { name: 'confirm', label: 'Powtórz hasło', type: 'password', autoComplete: 'new-password' },
        ]}
        validate={(v) => {
          if (!v.password) return 'Podaj nowe hasło.';
          return v.password !== v.confirm ? 'Hasła nie są takie same.' : null;
        }}
        onSubmit={async (v) => {
          await authService.resetPassword(email, token, v.password);
          navigate('/login', { state: { passwordReset: true } });
        }}
      />
    </section>
  );
}
