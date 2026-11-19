import { createBrowserRouter } from 'react-router';
import App from './App';
import CarCreatePage from './pages/CarCreatePage';
import CarDetailsPage from './pages/CarDetailsPage';
import CarEditPage from './pages/CarEditPage';
import ConfirmEmailPage from './pages/ConfirmEmailPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import RegisterPage from './pages/RegisterPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import CarsPage from './pages/CarsPage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'confirm-email', element: <ConfirmEmailPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'cars', element: <CarsPage /> },
          { path: 'cars/new', element: <CarCreatePage /> },
          { path: 'cars/:id', element: <CarDetailsPage /> },
          { path: 'cars/:id/edit', element: <CarEditPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
