// ===========================================================
// CartManager (MongoDB)
// -----------------------------------------------------------
// Maneja la lógica de negocio de los carritos.
// NO usa archivos JSON
// Consume el modelo Cart de MongoDB
// ===========================================================

import { CartModel } from '../models/cart.model.js';

export default class CartManager {

  // Obtener todos los carritos
  async getCarts() {
    try {
      return await CartModel.find().populate('products.product');
    } catch (error) {
      console.error('Error al obtener carritos:', error.message);
      return [];
    }
  }

  // Crear carrito vacío
  async createCart() {
    try {
      const newCart = await CartModel.create({ products: [] });
      return newCart;
    } catch (error) {
      console.error('Error al crear carrito:', error.message);
      return null;
    }
  }

  // Obtener carrito por ID (con populate)
  async getCartById(cid) {
    try {
      return await CartModel
        .findById(cid)
        .populate('products.product'); // <-- populate obligatorio
    } catch (error) {
      console.error(`Error al obtener carrito ${cid}:`, error.message);
      return null;
    }
  }

  // Agregar producto al carrito
  async addProductToCart(cid, pid) {
    try {
      const cart = await CartModel.findById(cid);
      if (!cart) return null;

      // Buscar si el producto ya existe en el carrito
      const productIndex = cart.products.findIndex(
        (p) => p.product.toString() === pid
      );

      if (productIndex !== -1) {
        // Si existe, incremento cantidad
        cart.products[productIndex].quantity++;
      } else {
        // Si no existe, lo agrego
        cart.products.push({ product: pid, quantity: 1 });
      }

      await cart.save();

      // Retorno carrito actualizado con populate
      return await this.getCartById(cid);
    } catch (error) {
      console.error(`Error al agregar producto ${pid} al carrito ${cid}:`, error.message);
      return null;
    }
  }
}
