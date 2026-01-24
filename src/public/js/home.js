/* =====================================================
   HOME - filtros
   ===================================================== */

/* =====================================================
   Filtro por categoría (SELECT)
   ===================================================== */

// Manejo el filtro de categorías del home.
// Muestro u oculto las cards según la categoría seleccionada.
const categoryFilter = document.getElementById('categoryFilter');
const products = document.querySelectorAll('.product-card');

if (categoryFilter) {
  categoryFilter.addEventListener('change', () => {
    const selectedCategory = categoryFilter.value;

    products.forEach(product => {
      const productCategory = product.dataset.category;

      if (
        selectedCategory === 'all' ||
        productCategory === selectedCategory
      ) {
        product.style.display = 'block';
      } else {
        product.style.display = 'none';
      }
    });
  });
}
