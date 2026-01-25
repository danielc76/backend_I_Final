// ===================================================== 
// realtime.js – Cliente para gestión de productos con Socket.io
// =====================================================

// =====================================================
// Inicialización y logs
// =====================================================
console.log('Cliente admin: script realtime.js cargado');

const socket = io();

socket.on('connect', () => {
    console.log('Conectado a Socket.io, ID:', socket.id);
});

socket.on('disconnect', () => {
    console.log('Desconectado de Socket.io');
});

// =====================================================
// Referencias al DOM
// =====================================================
const form = document.getElementById('formProducto');
const listaProductos = document.getElementById('listaProductos');

const inputTitle = document.getElementById('title');
const inputDescription = document.getElementById('description');
const inputPrice = document.getElementById('price');
const inputStock = document.getElementById('stock');
const inputCategory = document.getElementById('category');

// =====================================================
// Función para renderizar productos
// =====================================================
function renderProductos(productos) {
    console.log('Cliente: renderProductos llamado', productos);

    // Limpio la lista excepto encabezado
    listaProductos.querySelectorAll('.admin-card')?.forEach(n => n.remove());

    productos.forEach(prod => {
        const li = document.createElement('li');
        li.className = 'admin-card';
        li.innerHTML = `
            <span class="col col-title">${prod.title}</span>
            <span class="col col-price">$${prod.price}</span>
            <span class="col col-stock">${prod.stock}</span>
            <span class="col col-category">${prod.category}</span>
            <span class="col col-actions">
                <button class="btn-eliminar" data-id="${prod._id}">Eliminar</button>
                <button class="btn-actualizar" data-id="${prod._id}">Actualizar</button>
            </span>
        `;
        listaProductos.appendChild(li);
    });

    // =====================================================
    // Botones eliminar
    // =====================================================
    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            if (confirm('¿Seguro que querés eliminar este producto?')) {
                console.log('Cliente: emit eliminarProducto', id);
                socket.emit('eliminarProducto', id);
            }
        });
    });

    // =====================================================
    // Botones actualizar
    // =====================================================
    document.querySelectorAll('.btn-actualizar').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');

            const nuevoTitulo = prompt('Nuevo título:', '')?.trim();
            const nuevaDescripcion = prompt('Nueva descripción:', '')?.trim();
            const nuevoPrecio = Number(prompt('Nuevo precio:', 0));
            const nuevoStock = Number(prompt('Nuevo stock:', 0));
            const nuevaCategoria = prompt('Nueva categoría:', '')?.trim();

            if (nuevoTitulo && nuevaDescripcion && !isNaN(nuevoPrecio) && !isNaN(nuevoStock) && nuevaCategoria) {
                console.log('Cliente: emit actualizarProducto', {id, nuevoTitulo, nuevoPrecio, nuevoStock});
                socket.emit('actualizarProducto', {
                    id,
                    title: nuevoTitulo,
                    description: nuevaDescripcion,
                    price: nuevoPrecio,
                    stock: nuevoStock,
                    category: nuevaCategoria
                });
            } else {
                alert('Todos los campos son requeridos y deben ser válidos');
            }
        });
    });
}

// =====================================================
// Escucha del servidor: lista de productos
// =====================================================
socket.on('productos', (productos) => {
    console.log('Cliente: productos recibidos', productos);
    renderProductos(productos);
});

// =====================================================
// Escucha de errores
// =====================================================
socket.on('errorProducto', (msg) => {
    console.error('Cliente: errorProducto', msg);
    alert(msg.mensaje || 'Ocurrió un error al procesar la acción');
});

// =====================================================
// Envío de nuevo producto
// =====================================================
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = {
        title: inputTitle.value.trim(),
        description: inputDescription.value.trim(),
        price: Number(inputPrice.value),
        stock: Number(inputStock.value),
        category: inputCategory.value.trim()
    };

    if (!data.title || !data.description || isNaN(data.price) || isNaN(data.stock) || !data.category) {
        alert('Todos los campos son requeridos y deben ser válidos');
        return;
    }

    console.log('Cliente: emit nuevoProducto', data);
    socket.emit('nuevoProducto', data);
    form.reset();
    inputTitle.focus();
});

// =====================================================
// Pedir productos al conectarse
// =====================================================
socket.emit('get-products');
console.log('Cliente: emit get-products');
