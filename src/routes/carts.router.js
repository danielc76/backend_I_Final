// =========================================================== 
// API de carritos - Gestión de rutas
// ===========================================================
/*
En este archivo defino todas las rutas relacionadas con los carritos
de compra. 

Desde acá se crean carritos, se obtiene un carrito existente y se
agregan productos a un carrito específico.

Este router funciona como la interfaz pública del backend para el
flujo de carritos. Toda la lógica de negocio y el acceso a MongoDB
están delegados al CartManagerMongo.
*/
// ===========================================================

import { Router } from 'express';
import CartManager from '../managers/CartManagerMongo.js';

const router = Router();
const cartManager = new CartManager();

// ===========================================================
// POST /api/carts
// Crea un nuevo carrito vacío
// ===========================================================
router.post('/', async (req, res) => {
  try {
    const newCart = await cartManager.createCart();
    res.status(201).json(newCart);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear el carrito' });
  }
});

// ===========================================================
// GET /api/carts/:cid
// Obtiene un carrito por su ID
// ===========================================================
router.get('/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await cartManager.getCartById(cid);

    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el carrito' });
  }
});

// ===========================================================
// POST /api/carts/:cid/product/:pid
// Agrega un producto a un carrito existente
// ===========================================================
router.post('/:cid/product/:pid', async (req, res) => {
  try {
    const { cid, pid } = req.params;

    const cart = await cartManager.addProductToCart(cid, pid);

    if (!cart) {
      return res.status(404).json({ error: 'Carrito no encontrado' });
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: 'Error al agregar producto al carrito' });
  }
});

export default router;
