/* ===========================================================
   Carrito - Lógica del lado del cliente
   ===========================================================
   Manejo del carrito desde el navegador.
   Guardo solo el id del carrito en localStorage.
   Los productos y cantidades se persisten en MongoDB.
   =========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded – cart.js cargado');

  const buttons = document.querySelectorAll('.add-to-cart');
  console.log('Botones add-to-cart encontrados:', buttons.length);

  // ===========================================================
  // Obtención / creación del carrito
  // ===========================================================

  let cartId = localStorage.getItem('cartId');
  console.log('cartId inicial desde localStorage:', cartId);

  const getOrCreateCart = async () => {
    console.log('getOrCreateCart() llamado');

    if (cartId) {
      console.log('Usando cartId existente:', cartId);
      return cartId;
    }

    console.log('No hay cartId, creando carrito en backend...');

    try {
      const response = await fetch('/api/carts', { method: 'POST' });
      console.log('Response status POST /api/carts:', response.status);

      const cart = await response.json();
      console.log('Respuesta JSON del backend:', cart);

      cartId = cart?._id;
      console.log('cartId recibido:', cartId);

      if (!cartId) {
        console.error('ERROR: el backend NO devolvió _id');
        return null;
      }

      localStorage.setItem('cartId', cartId);
      console.log('cartId guardado en localStorage');

      return cartId;

    } catch (error) {
      console.error('Error en getOrCreateCart:', error);
      return null;
    }
  };

  // ===========================================================
  // Agregar producto al carrito
  // ===========================================================

  buttons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const productId = btn.dataset.id;
      console.log('Click en producto:', productId);

      const cid = await getOrCreateCart();
      console.log('cartId al hacer click:', cid);

      if (!cid) {
        console.error('No hay cartId, abortando POST');
        return;
      }

      const url = `/api/carts/${cid}/product/${productId}`;
      console.log('URL final del POST:', url);

      try {
        const res = await fetch(url, { method: 'POST' });
        console.log('Response status agregar producto:', res.status);

        if (!res.ok) {
          throw new Error('Error al agregar producto');
        }

        const data = await res.json();
        console.log('Producto agregado, backend respondió:', data);

        // ✅ Mensaje de éxito
        alert('Producto agregado al carrito');

      } catch (error) {
        console.error('Error al agregar producto:', error);
        alert('No se pudo agregar el producto');
      }
    });
  });
});
