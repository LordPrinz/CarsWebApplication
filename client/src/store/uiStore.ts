import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './authStore';

const NO_FAVORITES: string[] = [];

interface UiState {
  searchQuery: string;
  onlyFavorites: boolean;
  // Ulubione są przypisane do identyfikatora użytkownika, więc każdy ma własną listę.
  favoritesByUser: Record<string, string[]>;
  setSearchQuery: (query: string) => void;
  setOnlyFavorites: (value: boolean) => void;
  toggleFavorite: (userId: string, carId: string) => void;
  removeFavorite: (userId: string, carId: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      searchQuery: '',
      onlyFavorites: false,
      favoritesByUser: {},
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setOnlyFavorites: (onlyFavorites) => set({ onlyFavorites }),
      toggleFavorite: (userId, carId) =>
        set((state) => {
          const current = state.favoritesByUser[userId] ?? NO_FAVORITES;
          const next = current.includes(carId)
            ? current.filter((id) => id !== carId)
            : [...current, carId];
          return { favoritesByUser: { ...state.favoritesByUser, [userId]: next } };
        }),
      removeFavorite: (userId, carId) =>
        set((state) => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: (state.favoritesByUser[userId] ?? NO_FAVORITES).filter((id) => id !== carId),
          },
        })),
    }),
    {
      name: 'cars-ui',
      version: 1,
      partialize: (state) => ({ favoritesByUser: state.favoritesByUser }),
    },
  ),
);

// Po wylogowaniu lub zmianie użytkownika filtry z poprzedniej sesji nie powinny zostać.
useAuthStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) {
    useUiStore.setState({ searchQuery: '', onlyFavorites: false });
  }
});

/** Ulubione samochody aktualnie zalogowanego użytkownika. */
export function useFavorites() {
  const userId = useAuthStore((state) => state.user?.id);
  const ids = useUiStore((state) => (userId ? state.favoritesByUser[userId] : undefined)) ?? NO_FAVORITES;
  const toggle = useUiStore((state) => state.toggleFavorite);
  const remove = useUiStore((state) => state.removeFavorite);

  return {
    ids,
    toggle: (carId: string) => userId && toggle(userId, carId),
    remove: (carId: string) => userId && remove(userId, carId),
  };
}
