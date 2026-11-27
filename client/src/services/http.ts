import axios, { isAxiosError } from 'axios';
import { useAuthStore } from '../store/authStore';

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Content-Type celowo nie jest ustawiony globalnie: dla obiektu Axios wyśle JSON,
  // a dla FormData przeglądarka doda multipart/form-data razem z boundary.
  headers: { Accept: 'application/json' },
});

// Każde żądanie do API dostaje aktualny token JWT zalogowanego użytkownika.
http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().user?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 przy zapisanym tokenie oznacza, że token wygasł lub jest nieprawidłowy.
// Wylogowanie czyści stan, a chronione trasy same przekierują na /login.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isAxiosError(error) && error.response?.status === 401 && useAuthStore.getState().user) {
      useAuthStore.getState().logout(true);
    }
    return Promise.reject(error);
  },
);

interface ProblemDetails {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

export function errorMessage(err: unknown): string {
  if (isAxiosError<ProblemDetails>(err)) {
    if (err.code === 'ERR_CANCELED') return 'Żądanie zostało anulowane.';
    if (!err.response) return 'Brak połączenia z Cars.API. Czy backend jest uruchomiony?';

    const { status, data } = err.response;
    if (status === 400 && data?.errors) return Object.values(data.errors).flat().join(' ');
    if (data?.detail && (status === 400 || status === 401)) return data.detail;
    if (status === 401) return 'Sesja wygasła lub nie jesteś zalogowany.';
    if (status === 403) return 'Brak uprawnień do wykonania tej operacji.';
    if (status === 404) return 'Nie znaleziono zasobu.';
    return `Serwer zwrócił błąd ${status}${data?.title ? ` (${data.title})` : ''}.`;
  }
  return err instanceof Error ? err.message : 'Wystąpił nieznany błąd.';
}
