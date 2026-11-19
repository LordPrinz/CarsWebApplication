import { useState } from 'react';
import { Link } from 'react-router';
import AuthForm from '../components/AuthForm';
import StatusMessage from '../components/StatusMessage';
import { authService } from '../services/authService';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  return (
    <section className="auth-page">
      <h1>Odzyskiwanie hasła</h1>
      {sent ? (
        <>
          <StatusMessage type="loading">
            Jeśli konto o podanym adresie istnieje, wysłaliśmy na nie link do zmiany hasła.
          </StatusMessage>
          <Link to="/login">Wróć do logowania</Link>
        </>
      ) : (
        <AuthForm
          submitLabel="Wyślij link"
          fields={[{ name: 'email', label: 'E-mail', type: 'email', autoComplete: 'email' }]}
          validate={(v) => (v.email ? null : 'Podaj adres e-mail.')}
          onSubmit={async (v) => {
            await authService.forgotPassword(v.email);
            setSent(true);
          }}
        />
      )}
    </section>
  );
}
