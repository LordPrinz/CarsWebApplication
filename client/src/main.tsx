import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
import { router } from './router';

// Błędy 4xx nie mijają po ponowieniu, a 401 i tak wylogowuje użytkownika,
// więc zapytania nie są powtarzane.
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

// Bootstrap ma własny tryb ciemny; podążamy za ustawieniem systemu, jak reszta stylów.
const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
const applyTheme = () =>
  document.documentElement.setAttribute('data-bs-theme', colorScheme.matches ? 'dark' : 'light');
applyTheme();
colorScheme.addEventListener('change', applyTheme);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
