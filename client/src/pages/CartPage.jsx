import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            product: item._id,
            quantity: item.quantity,
          })),
        }),
      });

      if (!response.ok) throw new Error("Error al procesar el pedido");

      clearCart();
      navigate("/mis-pedidos");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div>
        <h2>Mi Carrito</h2>
        <p>Tu carrito está vacío.</p>
      </div>
    );
  }

  return (
    <div>
      <h2>Mi Carrito</h2>

      {cart.map((item) => (
        <div key={item._id}>
          <span>{item.nombre} - ${item.precio}</span>
          <button onClick={() => updateQuantity(item._id, item.quantity - 1)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>+</button>
          <button onClick={() => removeFromCart(item._id)}>Eliminar</button>
        </div>
      ))}

      <h3>Total: ${totalPrice}</h3>

      {error && <p>{error}</p>}

      <div>
        <button onClick={clearCart} disabled={loading}>
          Vaciar Carrito
        </button>
        <button onClick={handleCheckout} disabled={loading}>
          {loading ? "Procesando..." : "Finalizar Compra"}
        </button>
      </div>
    </div>
  );
};