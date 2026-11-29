import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

// Contextos globales (sesión y carrito)
import { AuthProvider } from "./context/AuthContext";
import { CartProvider, useCart } from "./context/CartContext";

// Componentes estructurales
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Páginas públicas
import HomePage from "./pages/HomePage";
import ContactPage from "./pages/ContactPage";
import AdminCreateProductPage from "./pages/AdminCreateProductPage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { CartPage } from "./pages/CartPage";
import NotFoundPage from "./pages/NotFoundPage";

// Páginas protegidas (necesitan sesión iniciada)
import ProfilePage from "./pages/ProfilePage";
import { OrdersPage } from "./pages/OrdersPage";

// App solo envuelve todo con los contextos.
// El contenido va aparte porque useCart() tiene que usarse DENTRO de <CartProvider>.
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ContenidoApp />
      </CartProvider>
    </AuthProvider>
  );
}

function ContenidoApp() {
  const { cart, addToCart, totalItems } = useCart();

  // El MiniCarrito del Navbar lee "cantidad" y CartContext guarda "quantity",
  // así que le pasamos una copia de cada item con los dos nombres.
  const carritoParaNavbar = cart.map((item) => ({ ...item, cantidad: item.quantity }));

  return (
    <div className="layout-app">
      <Navbar cartCount={totalItems} carrito={carritoParaNavbar} />

      <main>
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<HomePage onAddToCart={addToCart} />} />
          <Route path="/productos" element={<ProductsPage />} />
          <Route
            path="/productos/:id"
            element={<ProductDetailPage onAddToCart={addToCart} />}
          />
          <Route path="/contacto" element={<ContactPage />} />
          <Route path="/admin/crear-producto" element={<AdminCreateProductPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />

          {/* El carrito es público: el login se pide recién al tocar "Finalizar Compra" */}
          <Route path="/carrito" element={<CartPage />} />
          {/* El botón "Finalizar compra" del MiniCarrito apunta a /checkout */}
          <Route path="/checkout" element={<Navigate to="/carrito" replace />} />

          {/* Rutas protegidas: sin sesión redirigen a /login */}
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mis-pedidos"
            element={
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            }
          />

          {/* Cualquier otra URL */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
