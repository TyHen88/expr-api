const Product = require('../models/Product');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * @route   GET /api/v1/products
 * @desc    Get all products with optional filtering and pagination
 * @access  Public
 */
const getAllProducts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      minPrice,
      maxPrice,
      inStock,
      search,
      sort = 'createdAt',
      order = 'desc',
    } = req.query;

    // Build query object
    const query = {};

    if (category) {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (inStock !== undefined) {
      query.inStock = inStock === 'true';
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build sort object
    const sortOrder = order === 'desc' ? -1 : 1;
    const sortObj = { [sort]: sortOrder };

    // Execute query
    const products = await Product.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Product.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    return successResponse(res, {
      products,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalItems: total,
        itemsPerPage: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/v1/products/:id
 * @desc    Get single product by ID
 * @access  Public
 */
const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    return successResponse(res, { product }, 200);
  } catch (error) {
    if (error.name === 'CastError') {
      return errorResponse(res, 'Invalid product ID format', 400);
    }
    next(error);
  }
};

/**
 * @route   POST /api/v1/products
 * @desc    Create a new product
 * @access  Public (should be protected in production)
 */
const createProduct = async (req, res, next) => {
  try {
    const productData = req.body;

    // Check if product with same name already exists
    const existingProduct = await Product.findOne({ name: productData.name });
    if (existingProduct) {
      return errorResponse(res, 'Product with this name already exists', 409);
    }

    const product = await Product.create(productData);

    return successResponse(
      res,
      { product },
      201,
      'Product created successfully'
    );
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return errorResponse(res, errors.join(', '), 400);
    }
    next(error);
  }
};

/**
 * @route   PUT /api/v1/products/:id
 * @desc    Update a product (full update)
 * @access  Public (should be protected in production)
 */
const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true, // Return updated document
        runValidators: true, // Run schema validators
      }
    );

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    return successResponse(
      res,
      { product },
      200,
      'Product updated successfully'
    );
  } catch (error) {
    if (error.name === 'CastError') {
      return errorResponse(res, 'Invalid product ID format', 400);
    }
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return errorResponse(res, errors.join(', '), 400);
    }
    next(error);
  }
};

/**
 * @route   PATCH /api/v1/products/:id
 * @desc    Partially update a product
 * @access  Public (should be protected in production)
 */
const patchProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const product = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    return successResponse(
      res,
      { product },
      200,
      'Product updated successfully'
    );
  } catch (error) {
    if (error.name === 'CastError') {
      return errorResponse(res, 'Invalid product ID format', 400);
    }
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return errorResponse(res, errors.join(', '), 400);
    }
    next(error);
  }
};

/**
 * @route   DELETE /api/v1/products/:id
 * @desc    Delete a product
 * @access  Public (should be protected in production)
 */
const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return errorResponse(res, 'Product not found', 404);
    }

    return successResponse(
      res,
      null,
      200,
      'Product deleted successfully'
    );
  } catch (error) {
    if (error.name === 'CastError') {
      return errorResponse(res, 'Invalid product ID format', 400);
    }
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  patchProduct,
  deleteProduct,
};
