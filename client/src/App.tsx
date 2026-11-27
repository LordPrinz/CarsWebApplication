import { Outlet } from 'react-router';
import NavBar from './components/NavBar';

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container py-4">
        <Outlet />
      </main>
    </>
  );
}
