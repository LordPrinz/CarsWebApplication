import { Outlet } from 'react-router';
import NavBar from './components/NavBar';

// Wspólny układ: menu na górze, a pod nim aktualny widok z routera.
export default function App() {
  return (
    <>
      <NavBar />
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
