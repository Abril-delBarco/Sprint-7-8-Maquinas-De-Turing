import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/cart.css";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Muestra un número como precio argentino: 38900 -> "$38.900"
const formatearPrecio = (numero) => `$${Number(numero || 0).toLocaleString("es-AR")}`;

export const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, totalPrice, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    const token = localStorage.getItem("token");

    // Sin sesión: va a /login y, al iniciar sesión, vuelve al carrito
    if (!token) {
      navigate("/login", {
        state: {
          from: { pathname: "/carrito" },
          message: "Iniciá sesión para finalizar tu compra.",
        },
      });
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
      <section className="contenedor carrito-seccion">
        <span className="ojo-seccion">Tu compra</span>
        <h1 className="titulo-seccion">Mi Carrito</h1>
        <div className="carrito-vacio">
          <p>Tu carrito está vacío.</p>
          <Link to="/productos" className="boton boton--principal">
            Ver la colección
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="contenedor carrito-seccion">
      <span className="ojo-seccion">Tu compra</span>
      <h1 className="titulo-seccion">Mi Carrito</h1>

      <ul className="carrito-lista">
        {cart.map((item) => (
          <li key={item._id} className="carrito-item">
            <img
              src={item.imagenUrl || "/assets/logo.svg"}
              alt={item.nombre}
              className="carrito-item__img"
            />

            <div>
              <Link to={`/productos/${item._id}`} className="carrito-item__nombre">
                {item.nombre}
              </Link>
              <p className="carrito-item__precio">{formatearPrecio(item.precio)} c/u</p>
            </div>

            <div className="carrito-item__acciones">
              <div className="carrito-cantidad">
                <button
                  type="button"
                  aria-label="Quitar una unidad"
                  onClick={() => updateQuantity(item._id, item.quantity - 1)}
                >
                  -
                </button>
                <span>{item.quantity}</span>
                <button
                  type="button"
                  aria-label="Agregar una unidad"
                  onClick={() => updateQuantity(item._id, item.quantity + 1)}
                >
                  +
                </button>
              </div>

              <span className="carrito-item__subtotal">
                {formatearPrecio(item.precio * item.quantity)}
              </span>

              <button
                type="button"
                className="carrito-item__eliminar"
                onClick={() => removeFromCart(item._id)}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="carrito-resumen">
        <p className="carrito-resumen__total">
          <span>Total</span>
          <strong>{formatearPrecio(totalPrice)}</strong>
        </p>

        {error && <p className="carrito-error">{error}</p>}

        <div className="carrito-resumen__botones">
          <button
            type="button"
            className="boton boton--secundario"
            onClick={clearCart}
            disabled={loading}
          >
            Vaciar Carrito
          </button>
          <button
            type="button"
            className="boton boton--principal"
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? "Procesando..." : "Finalizar Compra"}
          </button>
        </div>
      </div>
    </section>
  );
};
