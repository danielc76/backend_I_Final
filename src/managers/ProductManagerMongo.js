// GESTOR DE PRODUCTOS CON MONGODB
/* ===========================================================
ProductManagerMongo
- Persistencia en MongoDB usando Mongoose
- Funciona para home (paginación + filtros) y admin (todos los productos)
=========================================================== */

import ProductModel from '../models/product.model.js';

export default class ProductManagerMongo {

    // -----------------------------------------------------------
    // Obtiene todos los productos (para admin o listado simple)
    // -----------------------------------------------------------
    async getProducts() {
        return await ProductModel.find({}).lean(); // sin filtros
    }

    // -----------------------------------------------------------
    // Busca un producto por su ID
    // -----------------------------------------------------------
    async getProductById(id) {
        return await ProductModel.findById(id).lean();
    }

    // -----------------------------------------------------------
    // Agrega un nuevo producto a la base de datos
    // -----------------------------------------------------------
    async addProduct(product) {
        const newProduct = await ProductModel.create(product);
        return newProduct;
    }

    // -----------------------------------------------------------
    // Actualiza un producto existente según su ID
    // -----------------------------------------------------------
    async updateProduct(id, updatedFields) {
        const updatedProduct = await ProductModel.findByIdAndUpdate(
            id,
            updatedFields,
            { new: true }
        );
        return updatedProduct;
    }

    // -----------------------------------------------------------
    // Elimina un producto por su ID
    // -----------------------------------------------------------
    async deleteProduct(id) {
        const result = await ProductModel.findByIdAndDelete(id);
        return result ? true : false;
    }

    // -----------------------------------------------------------
    // Obtiene productos con paginación, filtros y ordenamiento
    // (para home, lista pública)
    // -----------------------------------------------------------
    async getProductsPaginated({ limit = 10, page = 1, query, sort }) {

        const filter = {};

        // Filtro por categoría o status
        if (query) {
            if (query === 'true' || query === 'false') {
                filter.status = query === 'true';
            } else {
                filter.category = query;
            }
        }

        const options = {
            limit: Number(limit),
            page: Number(page),
            lean: true
        };

        // Orden por precio
        if (sort === 'asc' || sort === 'desc') {
            options.sort = { price: sort === 'asc' ? 1 : -1 };
        }

        // Ejecutamos paginación usando mongoose-paginate
        const result = await ProductModel.paginate(filter, options);

        return result;
    }
}
