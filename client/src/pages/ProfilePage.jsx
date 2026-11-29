import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

// Vista /perfil: muestra los datos del usuario logueado.
// Está protegida con <ProtectedRoute> en App.jsx, así que acá siempre hay usuario.
export default function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <section className="auth-seccion">
      <div className="contenedor">
        <div className="auth-tarjeta">
          <div className="auth-tarjeta__cabecera">
            <span className="ojo-seccion">Mi cuenta</span>
            <h1 className="titulo-seccion">Mi perfil</h1>
            <p className="auth-tarjeta__descripcion">
              Hola {user.nombre}, estos son los datos de tu cuenta.
            </p>
          </div>

          {/* Datos que guarda AuthContext al hacer login o registro */}
          <div className="formulario">
            <div className="campo">
              <label>Nombre</label>
              <p>{user.nombre}</p>
            </div>

            <div className="campo">
              <label>Email</label>
              <p>{user.email}</p>
            </div>

            <div className="campo">
              <label>Tipo de cuenta</label>
              <p>{user.rol === "admin" ? "Administrador" : "Cliente"}</p>
            </div>

            <Link to="/mis-pedidos" className="boton boton--principal">
              Ver mis pedidos
            </Link>

            {/* Al borrar la sesión, <ProtectedRoute> nos saca de /perfil y nos lleva a /login */}
            <button
              type="button"
              className="boton boton--secundario"
              onClick={logout}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
