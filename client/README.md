# Cars Client

Laboratorium 3: podstawy React + TypeScript + Vite. Dane samochodów udostępnia lokalny `json-server` (`db.json`).

## Uruchomienie

```bash
npm install
npm start
```

`npm start` uruchamia jednocześnie `json-server` na porcie 3000 i aplikację Vite na http://localhost:5173.
Można je też uruchomić osobno: `npm run server` i `npm run dev`. Adres API można zmienić zmienną `VITE_API_URL` (patrz `.env.example`).

## Widoki

| Ścieżka | Widok |
| --- | --- |
| `/` | `HomePage` |
| `/cars` | lista samochodów z filtrem po marce lub modelu (`?q=`) |
| `/cars/new` | formularz dodawania |
| `/cars/:id` | szczegóły samochodu |
| `/cars/:id/edit` | formularz edycji |
| `*` | `NotFoundPage` |

## Struktura

- `src/models`: typ `Car` i słowniki rodzaju paliwa oraz nadwozia
- `src/services/carService.ts`: komunikacja HTTP przez `fetch`
- `src/hooks/useCar.ts`: pobieranie jednego samochodu (szczegóły i edycja)
- `src/components`: `NavBar`, `CarListItem`, `CarForm`, `StatusMessage`
- `src/pages`: widoki podpięte pod router (`src/router.tsx`)
