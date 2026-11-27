import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import StatusMessage from '../components/StatusMessage';
import { authService } from '../services/authService';
import { errorMessage } from '../services/http';

type Result = { key: string; error: string | null };

// Token potwierdzający jest jednorazowy, a StrictMode uruchamia efekt dwa razy.
// Wspólna obietnica na link sprawia, że do API trafia tylko jedno żądanie.
const pending = new Map<string, Promise<string | null>>();

function confirmOnce(userId: string, token: string, key: string): Promise<string | null> {
  let request = pending.get(key);
  if (!request) {
    request = authService
      .confirmEmail(userId, token)
      .then(() => null)
      .catch((err) => errorMessage(err));
    pending.set(key, request);
  }
  return request;
}

export default function ConfirmEmailPage() {
  const [params] = useSearchParams();
  const userId = params.get('userId');
  const token = params.get('token');
  const key = `${userId}:${token}`;
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    if (!userId || !token) return;
    let cancelled = false;

    confirmOnce(userId, token, key).then((error) => {
      if (!cancelled) setResult({ key, error });
    });

    return () => {
      cancelled = true;
    };
  }, [userId, token, key]);

  const current = result?.key === key ? result : null;

  return (
    <section className="auth-page">
      <h1>Potwierdzenie adresu e-mail</h1>
      {(!userId || !token) && (
        <StatusMessage type="error">Link jest niekompletny.</StatusMessage>
      )}
      {userId && token && !current && (
        <StatusMessage type="loading">Potwierdzanie adresu…</StatusMessage>
      )}
      {current?.error && <StatusMessage type="error">{current.error}</StatusMessage>}
      {current && !current.error && (
        <>
          <StatusMessage type="loading">Adres e-mail został potwierdzony.</StatusMessage>
          <Link to="/login" className="btn btn-primary">
            Przejdź do logowania
          </Link>
        </>
      )}
    </section>
  );
}
