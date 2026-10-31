import { createBrowserRouter } from 'react-router';
import App from './App';
import CarCreatePage from './pages/CarCreatePage';
import CarDetailsPage from './pages/CarDetailsPage';
import CarEditPage from './pages/CarEditPage';
import CarsPage from './pages/CarsPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'cars', element: <CarsPage /> },
      { path: 'cars/new', element: <CarCreatePage /> },
      { path: 'cars/:id', element: <CarDetailsPage /> },
      { path: 'cars/:id/edit', element: <CarEditPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
