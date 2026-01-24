import mongoose from 'mongoose';
// Importo mongoose como librería que permite definir esquemas y modelos

import mongoosePaginate from 'mongoose-paginate-v2';
// Plugin para agregar paginación profesional a los modelos

// -----------------------------------------------------------
// Defino el ESQUEMA del producto
// Acá defino el formato que van a tener los documentos dentro de la colección
// -----------------------------------------------------------
const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
      // El título es obligatorio y debe ser texto
    },
    description: {
      type: String,
      required: true
      // La descripción del producto es obligatoria
    },
    price: {
      type: Number,
      required: true
      // Precio del producto, obligatorio
    },
    stock: {
      type: Number,
      required: true
      // Cantidad de unidades disponibles, obligatorio
    },
    category: {
      type: String,
      required: true
      // Categoría a la que pertenece el producto, obligatorio
    },
    status: {
      type: Boolean,
      default: true
      // Indica si el producto está disponible o no
    }
  },
  {
    timestamps: true
    // Mongo agrega automáticamente createdAt y updatedAt
  }
);

// -----------------------------------------------------------
// Plugin de paginación
// -----------------------------------------------------------
productSchema.plugin(mongoosePaginate);

// -----------------------------------------------------------
// Creo el MODEL a partir del esquema
// Este modelo es el que voy a usar para hacer CRUD
// (find, create, update, delete, etc.)
// -----------------------------------------------------------
const ProductModel = mongoose.model('products', productSchema);

// Exporto el modelo para poder usarlo desde el Manager Mongo
export default ProductModel;
