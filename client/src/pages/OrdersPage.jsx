import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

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

  if (loading) return <p>Cargando pedidos...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div>
      <h2>Mis Pedidos</h2>
      {orders.length === 0 ? (
        <p>Aún no realizaste ningún pedido.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id}>
            <p><strong>Pedido #{order._id}</strong></p>
            <p>Fecha: {new Date(order.createdAt).toLocaleDateString()}</p>
            <p>Total: ${order.total}</p>
          </div>
        ))
      )}
    </div>
  );
};