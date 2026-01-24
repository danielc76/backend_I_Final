/* ===========================================================
   ESTRUCTURA GENERAL DEL PROYECTO
   ===========================================================

   src/
   ├─ app.js
   │  - Archivo principal.
   │  - Acá levanto Express, conecto MongoDB, configuro Handlebars,
   │    inicializo Socket.io y registro todas las rutas.
   │
   ├─ managers/
   │  ├─ ProductManagerMongo.js
   │  │  - Lógica de negocio de productos.
   │  │  - Centraliza todo el acceso a MongoDB.
   │  │
   │  └─ CartManagerMongo.js
   │     - Lógica de negocio de carritos.
   │     - Maneja la relación carrito-productos en MongoDB.
   │   
   │
   ├─ models/
   │  ├─ product.model.js
   │  │  - Schema y modelo de productos (Mongoose).
   │  │
   │  └─ cart.model.js
   │     - Schema y modelo de carritos (Mongoose).
   │   
   │
   ├─ public/
   │  ├─ js/  (lógica del lado del Cliente)
   │     ├─ home.js
   │     │  - JS de la vista home.
   │     │  - Maneja filtros, paginación y acceso al carrito.
   │     │
   │     ├─ cart.js
   │     │  - Lógica del carrito en frontend.
   │     │  - Usa fetch para comunicarse con la API.
   │     │  - Guarda el cartId en localStorage.
   │     │
   │     ├─ products.js
   │     │  - JS asociado a productos.
   │     │  - Maneja interacciones básicas del listado.
   │     │
   │     └─ realtime.js
   │        - JS de la vista admin.
   │        - Maneja eventos de Socket.io en tiempo real.
   │
   ├─ routes/
   │  ├─ views.router.js
   │  │  - Rutas de vistas.
   │  │  - Renderiza Handlebars usando datos reales de MongoDB.
   │  │  - No expone endpoints de API.
   │  │
   │  ├─ products.router.js
   │  │  - API REST de productos.
   │  │  - Maneja GET, POST, PUT y DELETE.
   │  │
   │  └─ carts.router.js
   │     - API REST de carritos.
   │     - Maneja creación de carritos y agregado de productos.
   │
   │
   ├─ views/
   │  ├─ layouts/
   │  │  └─ main.handlebars
   │  │     - Layout base de la app.
   │  │
   │  ├─ home.handlebars
   │  │  - Vista principal.
   │  │  - Muestra productos, filtros y acceso al carrito.
   │  │
   │  ├─ cart.handlebars
   │  │  - Vista del carrito activo.
   │  │
   │  ├─ products.handlebars
   │  │  - Vista de productos para usuarios.
   │  │
   │  └─ realTimeProducts.handlebars
   │     - Vista de administración.
   │     - Permite crear, editar y eliminar productos en tiempo real.
   │     - Podría renombrarse como admin.handlebars.
   │
   │  └─ css/
   │     - Estilos de la aplicación.
   │
   └─ .env
      - Variables de entorno (MongoDB, puerto, etc).

   =========================================================== */



// ===========================================================
// App.js - Archivo principal del servidor
// Acá levanto Express, conecto MongoDB y configuro todo
// ===========================================================

import express from 'express';
import mongoose from 'mongoose';
import { engine } from 'express-handlebars';
import { Server } from 'socket.io';
import http from 'http';
import dotenv from 'dotenv';

// ===========================================================
// Variables de entorno
// Cargo las variables desde el .env
// ===========================================================
dotenv.config();

// Rutas
import viewsRouter from './routes/views.router.js';
import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';

// Managers
import CartManagerMongo from './managers/CartManagerMongo.js';
import ProductManagerMongo from './managers/ProductManagerMongo.js';

// ===========================================================
// Configuración general del servidor
// ===========================================================
const app = express();
const PORT = process.env.PORT || 8080;
const MONGO_URL = process.env.MONGO_URL;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

// ===========================================================
// Middlewares
// Acá configuro JSON, formularios y archivos estáticos
// ===========================================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('./src/public'));

// ===========================================================
// Handlebars
// Motor de plantillas para renderizar las vistas
// ===========================================================
app.engine('handlebars', engine({
  defaultLayout: 'main',
  helpers: {
    ifEquals: (a, b, options) => a == b ? options.fn(this) : options.inverse(this),
    multiply: (a, b) => a * b,
    add: (a, b) => a + b
  }
}));

app.set('view engine', 'handlebars');
app.set('views', './src/views');

// ===========================================================
// MongoDB
// Me conecto a Atlas usando la URL del .env
// ===========================================================
try {
  await mongoose.connect(MONGO_URL);
  console.log('MongoDB conectado correctamente a Atlas');
} catch (err) {
  console.error('Error al conectar MongoDB:', err);
  process.exit(1);
}

// ===========================================================
// Carrito por defecto (fallback)
// Sirve como respaldo si el frontend todavía no tiene cartId
// ===========================================================
const cartManager = new CartManagerMongo();
let DEFAULT_CART_ID = null;

const initCart = async () => {
  try {
    const carts = await cartManager.getCarts();

    if (!carts || carts.length === 0) {
      // Si no hay carritos en la DB, creo uno nuevo
      const newCart = await cartManager.createCart();
      DEFAULT_CART_ID = newCart._id.toString();
      console.log('Carrito inicial creado:', DEFAULT_CART_ID);
    } else {
      // Si ya hay carritos, uso el primero
      DEFAULT_CART_ID = carts[0]._id.toString();
      console.log('Carrito existente encontrado:', DEFAULT_CART_ID);
    }
  } catch (error) {
    console.error('Error al inicializar carrito:', error.message);
    process.exit(1);
  }
};

await initCart();

// Dejo disponible el cartId en todas las vistas
app.use((req, res, next) => {
  res.locals.cartId = DEFAULT_CART_ID;
  next();
});

// Log para confirmar que el carrito quedó inicializado
console.log('DEFAULT_CART_ID final:', DEFAULT_CART_ID);

// ===========================================================
// Rutas
// ===========================================================
app.use('/', viewsRouter);
app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);

// ===========================================================
// Socket.io
// Manejo productos en tiempo real (admin)
// ===========================================================
const productManager = new ProductManagerMongo();

io.on('connection', socket => {
  console.log('Cliente conectado por WebSocket');

  const enviarProductos = async () => {
    const productos = await productManager.getProducts();
    socket.emit('productos', productos);
  };

  enviarProductos();

  socket.on('nuevoProducto', async (data) => {
    try {
      await productManager.addProduct(data);
      enviarProductos();
    } catch (err) {
      socket.emit('errorProducto', { mensaje: err.message });
    }
  });

  socket.on('eliminarProducto', async (id) => {
    try {
      await productManager.deleteProduct(id);
      enviarProductos();
    } catch (err) {
      socket.emit('errorProducto', { mensaje: err.message });
    }
  });

  socket.on('actualizarProducto', async (data) => {
    try {
      await productManager.updateProduct(data.id, data);
      enviarProductos();
    } catch (err) {
      socket.emit('errorProducto', { mensaje: err.message });
    }
  });

  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
  });
});

// ===========================================================
// Arranque del servidor
// ===========================================================
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
