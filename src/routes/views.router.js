/* ===========================================================
   Router de vistas
   =========================================================== */

import { Router } from 'express';
import ProductManagerMongo from '../managers/ProductManagerMongo.js';
import CartManagerMongo from '../managers/CartManagerMongo.js';

const router = Router();

const productManager = new ProductManagerMongo();
const cartManager = new CartManagerMongo();

/* ===========================================================
   HOME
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
      sort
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
      sort: ''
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
   VISTA DEL CARRITO (ÚNICA FORMA CORRECTA)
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
      cartId: ''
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
      hayProductos: productos.length > 0
    });
  } catch (error) {
    res.render('realTimeProducts', {
      titulo: 'Productos en tiempo real (admin)',
      productos: [],
      hayProductos: false
    });
  }
});

export default router;
