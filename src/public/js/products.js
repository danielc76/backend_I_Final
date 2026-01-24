// =====================================================
// Vista USUARIO / CATÁLOGO
// Consumo por HTTP del endpoint GET /api/products
// =====================================================

// ----------------------------
// Estado de la vista
// ----------------------------
let currentPage = 1;
let currentQuery = '';
let currentSort = '';

// ----------------------------
// Referencias al DOM
// ----------------------------
const productsContainer = document.getElementById('productsContainer');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const selectSort = document.getElementById('sort');
const inputQuery = document.getElementById('query');
const btnFilter = document.getElementById('btnFilter');

// ----------------------------
// Fetch de productos
// ----------------------------
async function loadProducts() {
  const params = new URLSearchParams();

  params.append('page', currentPage);
  params.append('limit', 6);

  if (currentQuery) params.append('query', currentQuery);
  if (currentSort) params.append('sort', currentSort);

  const response = await fetch(`/api/products?${params.toString()}`);
  const data = await response.json();

  renderProducts(data.payload);
  updatePagination(data);
}

// ----------------------------
// Renderizado de cards
// ----------------------------
function renderProducts(products) {
  productsContainer.innerHTML = '';

  if (!products.length) {
    productsContainer.innerHTML = '<p>No hay productos para mostrar</p>';
    return;
  }

  products.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'product-card';

    card.innerHTML = `
      <h3>${prod.title}</h3>
      <p>${prod.description}</p>
      <p><strong>$${prod.price}</strong></p>
      <p>Stock: ${prod.stock}</p>
      <p>Categoría: ${prod.category}</p>
      <button>Agregar al carrito</button>
    `;

    productsContainer.appendChild(card);
  });
}

// ----------------------------
// Paginación
// ----------------------------
function updatePagination(data) {
  btnPrev.disabled = !data.hasPrevPage;
  btnNext.disabled = !data.hasNextPage;

  if (data.hasPrevPage) {
    btnPrev.onclick = () => {
      currentPage = data.prevPage;
      loadProducts();
    };
  }

  if (data.hasNextPage) {
    btnNext.onclick = () => {
      currentPage = data.nextPage;
      loadProducts();
    };
  }
}

// ----------------------------
// Eventos de filtros
// ----------------------------
btnFilter.addEventListener('click', () => {
  currentQuery = inputQuery.value.trim();
  currentPage = 1;
  loadProducts();
});

selectSort.addEventListener('change', () => {
  currentSort = selectSort.value;
  currentPage = 1;
  loadProducts();
});

// ----------------------------
// Carga inicial
// ----------------------------
loadProducts();
