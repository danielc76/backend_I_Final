/* ===========================================================
   Router de vistas
   ===========================================================

   En este archivo defino todas las rutas que renderizan vistas
   Handlebars. No expone endpoints de API.

   Acá:
   - Renderizo el HOME con productos paginados y filtros.
   - Renderizo la vista del carrito leyendo los datos reales
     desde MongoDB.
   - Renderizo la vista de administración en tiempo real.

   Toda la lógica de acceso a datos se delega a los Managers.
   =========================================================== */

import { Router } from 'express';
import ProductManagerMongo from '../managers/ProductManagerMongo.js';
import CartManagerMongo from '../managers/CartManagerMongo.js';

const router = Router();

const productManager = new ProductManagerMongo();
const cartManager = new CartManagerMongo();

/* ===========================================================
   Ruta HOME
   =========================================================== */

router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 5, query, sort } = req.query;

    const result = await productManager.getProductsPaginated({
      page,
      limit,
      query,
      sort
    });

    const categorias = [...new Set(result.docs.map(p => p.category))];

    res.render('home', {
      titulo: 'Listado de productos',
      productos: result.docs,
      categorias,
      hayProductos: result.docs.length > 0,
      page: result.page,
      totalPages: result.totalPages,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      query,
      sort,
      cartId: res.locals.cartId || ''
    });
  } catch (error) {
    res.render('home', {
      titulo: 'Listado de productos',
      productos: [],
      categorias: [],
      hayProductos: false,
      page: 1,
      totalPages: 1,
      hasPrevPage: false,
      hasNextPage: false,
      prevPage: 1,
      nextPage: 1,
      query: '',
      sort: '',
      cartId: res.locals.cartId || ''
    });
  }
});

/* ===========================================================
   Alias /productos
   =========================================================== */

router.get('/productos', (req, res) => {
  res.redirect('/');
});

/* ===========================================================
   Ruta CART (sin ID) - redirige al carrito por defecto
   =========================================================== */

router.get('/cart', (req, res) => {
  // Redirige automáticamente al carrito que inicializamos en app.js
  const cid = res.locals.cartId; 
  res.redirect(`/cart/${cid}`);
});

/* ===========================================================
   Vista del CARRITO
   =========================================================== */

router.get('/cart/:cid', async (req, res) => {
  try {
    const { cid } = req.params;

    const cart = await cartManager.getCartById(cid);

    if (!cart || cart.products.length === 0) {
      return res.render('cart', {
        titulo: 'Carrito',
        hayProductos: false,
        productos: [],
        total: 0,
        cartId: cid
      });
    }

    const productosParaVista = cart.products.map(item => ({
      id: item.product._id.toString(),
      title: item.product.title,
      price: item.product.price,
      quantity: item.quantity,
      subtotal: item.product.price * item.quantity
    }));

    const totalCarrito = productosParaVista.reduce(
      (acc, p) => acc + p.subtotal,
      0
    );

    res.render('cart', {
      titulo: 'Carrito de compras',
      productos: productosParaVista,
      hayProductos: true,
      total: totalCarrito,
      cartId: cid
    });
  } catch (error) {
    res.render('cart', {
      titulo: 'Carrito',
      hayProductos: false,
      productos: [],
      total: 0,
      cartId: res.locals.cartId || ''
    });
  }
});

/* ===========================================================
   Real Time Products (admin)
   =========================================================== */

router.get('/realtimeproducts', async (req, res) => {
  try {
    const productos = await productManager.getProducts();

    res.render('realTimeProducts', {
      titulo: 'Productos en tiempo real (admin)',
      productos,
      hayProductos: productos.length > 0,
      cartId: res.locals.cartId || ''
    });
  } catch (error) {
    res.render('realTimeProducts', {
      titulo: 'Productos en tiempo real (admin)',
      productos: [],
      hayProductos: false,
      cartId: res.locals.cartId || ''
    });
  }
});

export default router;
