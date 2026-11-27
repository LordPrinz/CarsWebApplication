import { Link, useNavigate } from 'react-router';
import AuthForm from '../components/AuthForm';
import { authService } from '../services/authService';

export default function RegisterPage() {
  const navigate = useNavigate();

  return (
    <section className="auth-page">
      <h1>Rejestracja</h1>
      <AuthForm
        submitLabel="Załóż konto"
        fields={[
          { name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' },
          { name: 'userName', label: 'Nazwa użytkownika', type: 'text', autoComplete: 'username' },
          { name: 'password', label: 'Hasło', type: 'password', autoComplete: 'new-password' },
          { name: 'confirm', label: 'Powtórz hasło', type: 'password', autoComplete: 'new-password' },
        ]}
        validate={(v) => {
          if (!v.email || !v.userName || !v.password) return 'Wypełnij wszystkie pola.';
          if (v.password !== v.confirm) return 'Hasła nie są takie same.';
          return null;
        }}
        onSubmit={async (v) => {
          await authService.register({ email: v.email, userName: v.userName, password: v.password });
          navigate('/login', { state: { registered: true } });
        }}
      >
        <p className="text-body-secondary">
          Masz już konto? <Link to="/login">Zaloguj się</Link>
        </p>
      </AuthForm>
    </section>
  );
}
