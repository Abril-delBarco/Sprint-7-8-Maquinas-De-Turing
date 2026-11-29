# Hermanos Jota — Sprint 7 y 8

Tienda online de la mueblería Hermanos Jota. Es una aplicación MERN: un backend con
Node.js, Express y MongoDB (Mongoose) que expone una API REST, y un frontend en React (Vite)
que la consume.

En este sprint se agregó **autenticación de usuarios** (registro y login con contraseñas
hasheadas con `bcrypt` y sesiones con JWT), **pedidos** asociados al usuario logueado,
un **carrito global** con Context API, **rutas protegidas** y el **despliegue** en la nube.

## Sitio publicado

| Parte                         | URL                       |
|-------------------------------|---------------------------|
| Frontend (Vercel)             | https://hermanos-jota-itba10.vercel.app      |
| Backend / API (Render)        | https://hermanos-jota-api-3g6b.onrender.com |
| Base de datos                 | MongoDB Atlas             |

> El backend está en el plan gratuito de Render: si pasa un rato sin uso se "duerme", y la
> primera petición puede tardar alrededor de un minuto en responder.

## Estructura

```
.
├── backend/                 API REST (Express + Mongoose)
│   ├── models/              Product, User, Order
│   ├── controllers/         authController, orderController
│   ├── middlewares/         authMiddleware (verifica el JWT)
│   ├── routes/              productRoutes, authRoutes, orderRoutes
│   └── server.js
└── client/                  Aplicación React (Vite + React Router)
    └── src/
        ├── context/         AuthContext (sesión) y CartContext (carrito)
        ├── components/      Navbar, ProtectedRoute, MiniCarrito, ...
        └── pages/           Login, Registro, Perfil, Carrito, Mis Pedidos, ...
```

## Requisitos
- Node.js 20.19 o superior (o 22.12+), que es lo que piden Vite y Mongoose
- MongoDB: local (`mongodb://127.0.0.1:27017/...`) o un cluster en MongoDB Atlas

## Variables de entorno

Los archivos `.env` no se suben al repositorio (están en `.gitignore`). En cada carpeta hay un
`.env.example`: se copia como `.env` y se completan los valores.

### Backend — `backend/.env`

| Variable     | Para qué sirve                                                        | Ejemplo / por defecto              |
|--------------|-----------------------------------------------------------------------|------------------------------------|
| `MONGO_URI`  | Cadena de conexión a MongoDB. **Obligatoria.**                        | `mongodb://127.0.0.1:27017/hermanos-jota` |
| `JWT_SECRET` | Clave con la que se firman y verifican los tokens. **Obligatoria.**   | una frase larga y secreta          |
| `PORT`       | Puerto donde escucha el servidor.                                     | `5000`                             |
| `CLIENT_URL` | Origen del frontend permitido por CORS. Se pueden poner varios separados por coma. | `http://localhost:5173` |

Si falta `MONGO_URI` o `JWT_SECRET`, el servidor no arranca y lo avisa por consola.

### Cliente — `client/.env`

| Variable       | Para qué sirve                                         | Por defecto             |
|----------------|--------------------------------------------------------|-------------------------|
| `VITE_API_URL` | URL del backend, **sin** `/api` al final.              | `http://localhost:5000` |

Vite lee las variables al arrancar: si se cambia, hay que reiniciar `npm run dev`.

## Cómo correrlo en local

1. **Backend**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   Debe mostrar `Servidor corriendo en el puerto 5000` y `Conexion exitosa a la base de datos`.

2. **Cliente** (en otra terminal)
   ```bash
   cd client
   npm install
   npm run dev
   ```
   Abrir `http://localhost:5173`.

Para generar la versión de producción del cliente: `npm run build` (queda en `client/dist`).

## Primer uso

La base de datos arranca **vacía**:

1. Entrar a `/admin/crear-producto` y cargar algunos productos (`nombre` y `precio` son obligatorios).
   Para la imagen se puede usar una del sitio, por ejemplo `/assets/sofa-patagonia.webp`
   (las disponibles están en `client/public/assets`).
2. Crear una cuenta en `/registro`. Al registrarse, la sesión queda iniciada.
3. Agregar productos al carrito, ir a `/carrito` y tocar **Finalizar Compra**.
4. El pedido aparece en `/mis-pedidos`.

## API

### Autenticación — `/api/auth`

| Método | Ruta                  | Body                          | Respuesta exitosa             |
|--------|-----------------------|-------------------------------|-------------------------------|
| POST   | `/api/auth/registro`  | `{ nombre, email, password }` | 201 — `{ token, user }`       |
| POST   | `/api/auth/login`     | `{ email, password }`         | 200 — `{ token, user }`       |

- La contraseña se guarda hasheada con `bcrypt` y debe tener al menos 6 caracteres.
- El token dura 7 días.
- Errores: `400` (datos faltantes o email ya registrado), `401` (credenciales inválidas).

### Pedidos — `/api/pedidos` (protegidas)

Las dos rutas necesitan el header `Authorization: Bearer <token>`. Sin token, o con uno
inválido o vencido, responden `401`.

| Método | Ruta                       | Body                                   | Respuesta exitosa                 |
|--------|----------------------------|----------------------------------------|-----------------------------------|
| POST   | `/api/pedidos`             | `{ items: [{ product, quantity }] }`   | 201 — el pedido creado            |
| GET    | `/api/pedidos/mis-pedidos` | —                                      | 200 — pedidos del usuario logueado |

El precio y el total los calcula el backend con los precios guardados en la base, no los que
manda el cliente.

### Productos — `/api/productos`

| Método | Ruta                 | Descripción                  | Respuesta exitosa |
|--------|----------------------|------------------------------|-------------------|
| GET    | `/api/productos`     | Lista completa               | 200               |
| GET    | `/api/productos/:id` | Producto por `_id`           | 200               |
| POST   | `/api/productos`     | Crea un producto             | 201               |
| PUT    | `/api/productos/:id` | Actualiza un producto        | 200               |
| DELETE | `/api/productos/:id` | Elimina un producto          | 200               |

## Modelos

| Modelo    | Campos principales                                                                 |
|-----------|------------------------------------------------------------------------------------|
| `Product` | `nombre`, `descripcion`, `precio`, `stock`, `imagenUrl`                            |
| `User`    | `nombre`, `email` (único), `password` (hasheada), `rol` (`usuario` o `admin`)      |
| `Order`   | `user` (referencia a User), `items` (`product`, `name`, `price`, `quantity`), `total`, `status` |

Mongoose agrega además `_id`, `createdAt` y `updatedAt`.

## Páginas del cliente

| Ruta                     | Acceso        | Contenido                                                    |
|--------------------------|---------------|--------------------------------------------------------------|
| `/`                      | Pública       | Inicio, con la colección tomada de la API                    |
| `/productos`             | Pública       | Catálogo                                                     |
| `/productos/:id`         | Pública       | Detalle de un producto, con botón para agregarlo al carrito  |
| `/contacto`              | Pública       | Formulario de contacto                                       |
| `/admin/crear-producto`  | Pública       | Formulario de alta de productos                              |
| `/registro`              | Pública       | Crear cuenta                                                 |
| `/login`                 | Pública       | Iniciar sesión                                               |
| `/carrito`               | Pública       | Carrito completo y botón **Finalizar Compra** (pide login)   |
| `/perfil`                | **Protegida** | Datos del usuario y cierre de sesión                         |
| `/mis-pedidos`           | **Protegida** | Historial de pedidos del usuario                             |
| cualquier otra           | Pública       | Página 404                                                   |

Las rutas protegidas usan el componente `<ProtectedRoute>`: si no hay sesión iniciada redirigen
a `/login`, y después de iniciar sesión se vuelve a la página que se quería ver.

La sesión (token y datos del usuario) y el carrito se guardan en `localStorage`, así que se
mantienen al recargar la página.

## Despliegue

| Parte    | Plataforma    | Configuración                                                                  |
|----------|---------------|--------------------------------------------------------------------------------|
| Base     | MongoDB Atlas | Cluster gratuito (M0). En *Network Access* se permite `0.0.0.0/0`, porque Render no tiene una IP fija. |
| Backend  | Render        | *Web Service*, carpeta raíz `backend`, build `npm install`, start `npm start`. Variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`. |
| Frontend | Vercel        | Carpeta raíz `client`, framework Vite. Variable: `VITE_API_URL`.               |

- `CLIENT_URL` en Render es la URL de Vercel, sin `/` al final.
- `VITE_API_URL` en Vercel es la URL de Render, sin `/api` ni `/` al final.
- `client/vercel.json` redirige todas las rutas a `index.html`. Sin eso, recargar la página
  en `/perfil` o `/mis-pedidos` da error 404, porque esas rutas las maneja React Router y no existen
  como archivos.

## Alcance y limitaciones
- `/admin/crear-producto` no está protegida: cualquiera que conozca la URL puede crear productos.
  El modelo `User` ya tiene el campo `rol`, pero no se usa todavía para restringir accesos.
- Al cerrar sesión estando en `/perfil` o `/mis-pedidos`, el sitio lleva a `/login`.
- El formulario de contacto es solo visual: no envía los datos a ningún servidor.
- No hay pasarela de pago: al finalizar la compra el pedido queda guardado con estado `pendiente`.

## Equipo

| Integrante | Responsabilidad                                                        | Usuario de GitHub  |
|------------|------------------------------------------------------------------------|--------------------|
| 1          | Backend: modelo `User`, registro y login con `bcrypt` y JWT            | Abril-delBarco     |
| 2          | Backend: middleware de autorización, modelo `Order` y rutas de pedidos | MatiasIsmaelA      |
| 3          | Frontend: `AuthContext`, Login, Registro y Navbar condicional          | Zeindesito         |
| 4          | Frontend: `CartContext`, carrito, checkout y Mis Pedidos               | Lauchax            |
| 5          | Frontend y DevOps: `ProtectedRoute`, Perfil, integración, deploy y README | MartinOrtega3RL |
