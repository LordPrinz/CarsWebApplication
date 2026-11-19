# Cars Client

Laboratorium 4: React + TypeScript + Vite, komunikacja z `Cars.API` przez Axios, stan interfejsu (wyszukiwanie, ulubione) w Zustand.

## Uruchomienie

```bash
dotnet run --project ../Cars.API --launch-profile http   # API na http://localhost:5218
npm install
npm run dev                                              # klient na http://localhost:5173
```

Adres API jest w `.env.development` (`VITE_API_URL`, wzór w `.env.example`). Cars.API dopuszcza CORS z `http://localhost:5173` (`Cors:AllowedOrigins`).

## Widoki

| Ścieżka | Widok |
| --- | --- |
| `/` | `HomePage` |
| `/cars` | lista samochodów z wyszukiwarką i filtrem ulubionych |
| `/cars/new` | formularz dodawania |
| `/cars/:id` | szczegóły samochodu |
| `/cars/:id/edit` | formularz edycji |
| `*` | `NotFoundPage` |

## Struktura

- `src/models`: typ `Car` i słowniki rodzaju paliwa oraz nadwozia
- `src/services/carService.ts`: komunikacja HTTP przez Axios
- `src/store/uiStore.ts`: magazyn Zustand (wyszukiwanie, filtr, ulubione z `persist`)
- `src/hooks/useCar.ts`: pobieranie jednego samochodu (szczegóły i edycja)
- `src/components`: `NavBar`, `CarListItem`, `CarForm`, `StatusMessage`
- `src/pages`: widoki podpięte pod router (`src/router.tsx`)
