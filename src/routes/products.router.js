// ===========================================================
// API de productos - Gestiona las rutas de Productos
// -----------------------------------------------------------
/*
 Contiene todas las rutas que se encargan de recibir las peticiones HTTP relacionadas con los productos.
  Es la interfaz pública del backend para todo lo que sea productos.
 Cada endpoint (GET, POST, PUT, DELETE) llama al ProductManager 
 para que haga las operaciones sobre el archivo JSON.

 EN EL TP ANTERIOR: los endpoints llamaban a ProductManager y se trabajaba con un archivo products.json.
 EN EL TP FINAL:  Ya no usamos archivos JSON. Los endpoints interactúan con MongoDB a través de Mongoose Models,
 pero el concepto de endpoint y responsabilidad del router se mantiene igual.

 NOTA INTERNA: 
 La implementación de los Routers de express no los planteo dentro de una clase, 
 se escriben como una colección de funciones porque se usan sólo para decirle al servidor 
 qué hacer cuando llega una petición HTTP a cierta URL.
 No tiene propiedades propias ni necesita “recordar” nada entre llamadas.
 Por eso los archivos los pongo en minúsculas, representan una colección de rutas, 
 no una entidad lógica con comportamiento propio.
 
 En el tp anterior, cada endpoint llamaba al ProductManager para que haga las operaciones sobre el archivo JSON.
 EN EL TP FINAL:  Cada endpoint llama directamente al modelo de Mongoose, que ya encapsula la lógica de acceso a la base de datos.

 Un endpoint (“puerta de entrada” del backend) es una dirección específica dentro de una API 
 donde el cliente (por ejemplo, Postman o el front-end) 
 puede enviar una solicitud (request) para obtener o modificar datos.
 Cada endpoint combina una URL (/api/products) y 
 un método HTTP (GET, POST, PUT, DELETE) 
 y una acción que es la función que ejecuta el servidor para resolver la solicitud.


 ===========================================================*/

import { Router } from 'express';

// EN EL TP ANTERIOR:
// import ProductManager from '../managers/ProductManager.js';

// EN EL TP FINAL:
// Importo directamente el modelo de Mongoose. El modelo ya sabe a qué colección apunta y qué schema usa.
import ProductModel from '../models/product.model.js';

// Creo el enrutador de Express
const router = Router();

// EN EL TP ANTERIOR: instanciaba mi gestor de productos, que manejaba el archivo products.json
// const productManager = new ProductManager();
// EN EL TP FINAL: No se instancia nada, el Model se usa directamente.

/* ===============================================================
 CÓDIGOS HTTP – RESUMEN GENERAL PARA APIs REST
-----------------------------------------------------------------
| Código | Nombre                  | Cuándo se usa              |
|--------|-------------------------|----------------------------|
| 200    | OK                      | Operación exitosa          |
| 201    | Created                 | Recurso creado (POST)      |
| 400    | Bad Request             | Datos inválidos del cliente|
| 401    | Unauthorized            | No autenticado             |
| 403    | Forbidden               | Sin permisos               |
| 404    | Not Found               | Recurso inexistente        |
| 409    | Conflict                | Conflicto de datos (unique)|
| 500    | Internal Server Error   | Error del servidor         |
=============================================================== */

//// #######################################################
//// ###### ENDPOINTS DE PRODUCTS ######////

// -----------------------------------------------------------
// GET /api/products
//  Devuelve el listado completo de productos con paginación, filtros y ordenamiento
// -----------------------------------------------------------
router.get('/', async (req, res) => {
  try {

    // -------------------------------------------------------
    // Query params
    // -------------------------------------------------------
    const { limit = 10, page = 1, query, sort } = req.query;

    // -------------------------------------------------------
    // Construcción del filtro
    // -------------------------------------------------------
    const filter = {};

    if (query) {
      // Búsqueda por categoría o disponibilidad
      if (query === 'true' || query === 'false') {
        filter.status = query === 'true';
      } else {
        filter.category = query;
      }
    }

    // -------------------------------------------------------
    // Opciones de paginación
    // -------------------------------------------------------
    const options = {
      limit: Number(limit),
      page: Number(page),
      lean: true
    };

    if (sort === 'asc' || sort === 'desc') {
      options.sort = { price: sort === 'asc' ? 1 : -1 };
    }

    // -------------------------------------------------------
    // Ejecuto paginación con mongoose-paginate-v2
    // -------------------------------------------------------
    const result = await ProductModel.paginate(filter, options);

    // -------------------------------------------------------
    // Respuesta con formato pedido
    // -------------------------------------------------------
    res.json({
      status: 'success',
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage
        ? `/api/products?page=${result.prevPage}&limit=${limit}`
        : null,
      nextLink: result.hasNextPage
        ? `/api/products?page=${result.nextPage}&limit=${limit}`
        : null
    });

  } catch (error) {
    console.error('Error al obtener productos:', error);

    res.status(500).json({
      status: 'error',
      message: 'Error interno del servidor'
    });
  }
});

// =========================================================
// GET /api/products/:pid
// Devuelve un producto según el ID que le paso por parámetro
// =========================================================
router.get('/:pid', async (req, res) => {
  try {
    // EN EL TP ANTERIOR: // const product = await productManager.getProductById(req.params.pid);

    // EN EL TP FINAL:  // findById busca por _id de MongoDB
    const product = await ProductModel.findById(req.params.pid);

    // Si no existe el producto, devuelvo un error 404
    if (!product)
      return res.status(404).json({ error: 'Producto no encontrado' });

    // Si lo encontró, lo devuelvo junto con un mensaje
    res.json({
      message: 'Producto encontrado correctamente',
      product
    });
  } catch (error) {
    res.status(400).json({ error: 'ID inválido' });
  }
});

// =========================================================
// POST /api/products
// Crea un nuevo producto a partir de los datos del body
// =========================================================
router.post('/', async (req, res) => {
  try {
    /*
      EN EL TP ANTERIOR:   Se hacía validación manual porque no había schema.
       EN EL TP FINAL:    La validación básica (tipos, required, defaults)   la maneja Mongoose desde el Schema del modelo.     */

    const newProduct = await ProductModel.create(req.body);

    res.status(201).json({
      message: 'Producto creado correctamente',
      product: newProduct
    });
  } catch (error) {
    res.status(400).json({
      error: 'Estructura inválida',
      details: error.message
    });
  }
});

// =========================================================
// PUT /api/products/:pid
// Actualiza un producto existente según el ID
// =========================================================
router.put('/:pid', async (req, res) => {
  try {

    const updated = await ProductModel.findByIdAndUpdate(
      req.params.pid,   //  ID del documento a modificar
      req.body,         //  Campos nuevos que quiero aplicar
      {                 //  Opciones de comportamiento
        new: true,
        runValidators: true
        /*  new: true → devuelve el documento actualizado
         runValidators: true → respeta las validaciones del schema   */
      }
    );

    if (!updated)
      return res.status(404).json({ error: 'Producto no encontrado' });

    res.json({
      message: 'Producto actualizado correctamente',
      product: updated
    });
  } catch (error) {
    res.status(400).json({
      error: 'Error al actualizar producto',
      details: error.message
    });
  }
});

// =========================================================
// DELETE /api/products/:pid
// Elimina un producto según el ID
// =========================================================
router.delete('/:pid', async (req, res) => {
  try {
    const deleted = await ProductModel.findByIdAndDelete(req.params.pid);

    // Si no existe, devuelvo error 404
    if (!deleted)
      return res.status(404).json({ error: 'Producto no encontrado' });

    // Si se eliminó, mando mensaje de confirmación
    res.json({
      message: 'Producto eliminado correctamente'
    });
  } catch (error) {
    res.status(400).json({ error: 'ID inválido' });
  }
});



// Exporto el router para poder usarlo en app.js
export default router;
