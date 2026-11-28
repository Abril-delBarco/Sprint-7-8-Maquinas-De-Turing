import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { CartPage } from './pages/CartPage';
import { OrdersPage } from './pages/OrdersPage';
import './App.css';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        {/* Aquí irá el <Navbar /> cuando tu compañero lo suba */}
        
        <Routes>
          {/* Redirección temporal mientras no esté la Home */}
          <Route path="/" element={<Navigate to="/carrito" />} />
          
          {/* Tus rutas asignadas */}
          <Route path="/carrito" element={<CartPage />} />
          <Route path="/mis-pedidos" element={<OrdersPage />} />
          
          {/* Aquí tus compañeros agregarán /login, /register, /productos, etc. */}
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;