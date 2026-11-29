import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/cart.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Muestra un número como precio argentino: 38900 -> "$38.900"
const formatearPrecio = (numero) => `$${Number(numero || 0).toLocaleString("es-AR")}`;

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/api/pedidos/mis-pedidos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("No se pudieron cargar los pedidos");

        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error cargando pedidos:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  return (
    <section className="contenedor carrito-seccion">
      <span className="ojo-seccion">Mi cuenta</span>
      <h1 className="titulo-seccion">Mis Pedidos</h1>

      {loading && <p className="carrito-vacio">Cargando pedidos...</p>}

      {!loading && error && <p className="carrito-error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="carrito-vacio">
          <p>Aún no realizaste ningún pedido.</p>
          <Link to="/productos" className="boton boton--principal">
            Ver la colección
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <ul className="pedidos-lista">
          {orders.map((order) => (
            <li key={order._id} className="pedido">
              <div className="pedido__cabecera">
                <div>
                  {/* Los últimos 6 caracteres del _id alcanzan para identificar el pedido */}
                  <p className="pedido__numero">Pedido #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="pedido__fecha">
                    {new Date(order.createdAt).toLocaleDateString("es-AR")}
                  </p>
                </div>
                <span className="pedido__estado">{order.status}</span>
              </div>

              <ul className="pedido__items">
                {order.items.map((item) => (
                  <li key={item.product}>
                    <span>
                      {item.quantity} x {item.name}
                    </span>
                    <span>{formatearPrecio(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <p className="pedido__total">
                <span>Total</span>
                <span>{formatearPrecio(order.total)}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
