import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        setOrders(data);
      } catch (error) {
        console.error("Error cargando pedidos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) return <p>Cargando pedidos...</p>;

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