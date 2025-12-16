const express = require('express');
const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  patchProduct,
  deleteProduct,
} = require('../controllers/productController');

const { validateProduct } = require('../middleware/validateRequest');

/**
 * RESTful Routes for Products
 * 
 * GET    /api/v1/products        - Get all products
 * GET    /api/v1/products/:id    - Get single product
 * POST   /api/v1/products        - Create new product
 * PUT    /api/v1/products/:id    - Full update product
 * PATCH  /api/v1/products/:id    - Partial update product
 * DELETE /api/v1/products/:id    - Delete product
 */

// GET /api/v1/products
router.get('/', getAllProducts);

// GET /api/v1/products/:id
router.get('/:id', getProductById);

// POST /api/v1/products
router.post('/', validateProduct, createProduct);

// PUT /api/v1/products/:id (full update)
router.put('/:id', validateProduct, updateProduct);

// PATCH /api/v1/products/:id (partial update)
router.patch('/:id', patchProduct);

// DELETE /api/v1/products/:id
router.delete('/:id', deleteProduct);

module.exports = router;
