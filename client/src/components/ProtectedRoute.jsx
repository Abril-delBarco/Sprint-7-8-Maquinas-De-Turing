import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Envuelve las páginas que necesitan sesión iniciada (/perfil y /mis-pedidos).
// Si no hay usuario logueado, redirige a /login.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Mientras AuthContext lee el token guardado en localStorage todavía no sabemos
  // si hay sesión. Si redirigiéramos acá, al recargar /perfil nos sacaría al login.
  if (loading) {
    return (
      <section className="contenedor">
        <p>Cargando...</p>
      </section>
    );
  }

  // Sin sesión: mandamos a /login y guardamos de qué página venía.
  // LoginPage lee location.state.from para volver acá después de iniciar sesión.
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Con sesión: se muestra la página normalmente
  return children;
}
