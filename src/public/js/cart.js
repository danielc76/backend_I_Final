/* ===========================================================
   Carrito - Lógica del lado del cliente (FIX DEFINITIVO)
   =========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  const buttons = document.querySelectorAll('.add-to-cart');
  const btnVerCarrito = document.getElementById('ver-carrito');

  // ===========================================================
  // SINCRONIZACIÓN DE CART ID (REGLA DE ORO)
  // ===========================================================

  const cartIdFromView = document.getElementById('cart-id')?.textContent;
  let cartId = localStorage.getItem('cartId');

  // 👉 Si la vista trae cartId, ESE ES EL VERDADERO
  if (cartIdFromView) {
    cartId = cartIdFromView.trim();
    localStorage.setItem('cartId', cartId);
  }

  // ===========================================================
  // Obtención / creación del carrito
  // ===========================================================

  const getOrCreateCart = async () => {
    if (cartId) return cartId;

    try {
      const response = await fetch('/api/carts', { method: 'POST' });
      const cart = await response.json();

      cartId = cart?._id;
      if (!cartId) return null;

      localStorage.setItem('cartId', cartId);
      return cartId;

    } catch (error) {
      console.error('Error creando carrito:', error);
      return null;
    }
  };

  // ===========================================================
  // Agregar producto al carrito
  // ===========================================================

  buttons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const productId = btn.dataset.id;
      const cid = await getOrCreateCart();

      if (!cid) return;

      try {
        const res = await fetch(`/api/carts/${cid}/product/${productId}`, {
          method: 'POST'
        });

        if (!res.ok) throw new Error();

        alert('Producto agregado al carrito');

      } catch {
        alert('No se pudo agregar el producto');
      }
    });
  });

  // ===========================================================
  // IR AL CARRITO (DESDE HEADER)
  // ===========================================================

  if (btnVerCarrito) {
    btnVerCarrito.addEventListener('click', (e) => {
      e.preventDefault();

      const cid = localStorage.getItem('cartId');

      if (!cid) {
        alert('No hay carrito activo');
        return;
      }

      window.location.href = `/cart/${cid}`;
    });
  }

});
