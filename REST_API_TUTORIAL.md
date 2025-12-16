# REST API Tutorial: Node.js + Express.js + MongoDB

A comprehensive step-by-step guide to building a REST API with best practices.

---

## 📋 Table of Contents

1. [Project Setup](#1-project-setup)
2. [API Structure](#2-api-structure)
3. [Model Definition](#3-model-definition)
4. [Route Implementation](#4-route-implementation)
5. [Best Practices](#5-best-practices)
6. [Testing the API](#6-testing-the-api)

---

## 1. Project Setup

### Step 1.1: Initialize Node.js Project

```bash
# Create project directory (if not exists)
mkdir expr-backend
cd expr-backend

# Initialize npm project
npm init -y
```

**What this does:**
- Creates a `package.json` file with default configuration
- Sets up the project structure for Node.js

### Step 1.2: Install Core Dependencies

```bash
# Install production dependencies
npm install express mongoose dotenv cors helmet morgan compression express-validator

# Install development dependencies
npm install -D nodemon
```

**Package Explanations:**
- `express`: Web framework for Node.js
- `mongoose`: MongoDB object modeling tool
- `dotenv`: Loads environment variables from `.env` file
- `cors`: Enables Cross-Origin Resource Sharing
- `helmet`: Security middleware for Express
- `morgan`: HTTP request logger middleware
- `compression`: Gzip compression middleware
- `express-validator`: Request validation middleware
- `nodemon`: Auto-restarts server during development

### Step 1.3: Update package.json Scripts

```json
{
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js"
  }
}
```

**Command to update:**
```bash
# Edit package.json manually or use:
npm pkg set scripts.start="node src/server.js"
npm pkg set scripts.dev="nodemon src/server.js"
```

### Step 1.4: Create Environment Configuration

```bash
# Create .env file
touch .env

# Create .env.example template
touch .env.example
```

**`.env` file content:**
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/your-database-name
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

**`.env.example` file content:**
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/your-database-name
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

---

## 2. API Structure

### Step 2.1: Create Directory Structure

```bash
# Create main directories
mkdir -p src
mkdir -p src/config
mkdir -p src/models
mkdir -p src/controllers
mkdir -p src/routers
mkdir -p src/middleware
mkdir -p src/services
mkdir -p src/utils
```

**Recommended File/Folder Layout:**
```
expr-backend/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── nodemon.json
└── src/
    ├── server.js          # Entry point, starts the server
    ├── app.js             # Express app configuration
    ├── config/
    │   ├── database.js    # MongoDB connection
    │   └── env.js         # Environment variable validation
    ├── models/
    │   └── Product.js     # Mongoose schema/model
    ├── controllers/
    │   └── productController.js  # Business logic
    ├── routers/
    │   └── productRoutes.js      # Route definitions
    ├── middleware/
    │   ├── errorHandler.js       # Global error handler
    │   ├── validateRequest.js    # Request validation
    │   └── notFound.js           # 404 handler
    ├── services/
    │   └── productService.js     # Service layer (optional)
    └── utils/
        └── response.js           # Standardized response helpers
```

**Why this structure?**
- **Separation of Concerns**: Each layer has a specific responsibility
- **Scalability**: Easy to add new resources (users, orders, etc.)
- **Maintainability**: Clear organization makes code easier to understand
- **Testability**: Each component can be tested independently

### Step 2.2: Create Core Application Files

**Create `src/app.js`:**
```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

// Import routes
const productRoutes = require('./routers/productRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/v1/products', productRoutes);

// 404 handler (must be after all routes)
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
```

**Create `src/server.js`:**
```javascript
require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 API Base: http://localhost:${PORT}/api/v1`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});
```

**Create `src/config/database.js`:**
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // These options are recommended for Mongoose 6+
      // useNewUrlParser: true,      // No longer needed in Mongoose 6+
      // useUnifiedTopology: true,   // No longer needed in Mongoose 6+
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
```

**Create `nodemon.json`:**
```json
{
  "watch": ["src"],
  "ext": "js,json",
  "ignore": ["src/**/*.test.js"],
  "exec": "node src/server.js",
  "env": {
    "NODE_ENV": "development"
  }
}
```

---

## 3. Model Definition

### Step 3.1: Create Mongoose Schema

**Create `src/models/Product.js`:**
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
      validate: {
        validator: function(value) {
          return value >= 0;
        },
        message: 'Price must be a positive number',
      },
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      enum: {
        values: ['electronics', 'clothing', 'books', 'food', 'toys', 'other'],
        message: 'Category must be one of: electronics, clothing, books, food, toys, other',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      validate: {
        validator: function(value) {
          if (!value) return true; // Optional field
          return /^https?:\/\/.+/.test(value);
        },
        message: 'Image URL must be a valid HTTP/HTTPS URL',
      },
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for faster queries
productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });

// Virtual for formatted price
productSchema.virtual('formattedPrice').get(function() {
  return `$${this.price.toFixed(2)}`;
});

// Instance method: Check if product is available
productSchema.methods.isAvailable = function() {
  return this.inStock && this.stock > 0;
};

// Static method: Find products by category
productSchema.statics.findByCategory = function(category) {
  return this.find({ category, inStock: true });
};

// Pre-save middleware: Update inStock based on stock
productSchema.pre('save', function(next) {
  this.inStock = this.stock > 0;
  next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
```

**Key Concepts Explained:**

1. **Schema Definition**: Defines the structure of documents in MongoDB
2. **Validation**: Built-in validators ensure data integrity
3. **Timestamps**: Automatically tracks `createdAt` and `updatedAt`
4. **Indexes**: Improve query performance
5. **Virtuals**: Computed properties that don't exist in the database
6. **Methods**: Instance methods (on documents) and static methods (on models)
7. **Middleware**: Pre/post hooks for lifecycle events

---

## 4. Route Implementation

### Step 4.1: Create Controller

**Create `src/controllers/productController.js`:**
```javascript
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
```

### Step 4.2: Create Routes

**Create `src/routers/productRoutes.js`:**
```javascript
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
```

### Step 4.3: Create Utility Functions

**Create `src/utils/response.js`:**
```javascript
/**
 * Standardized response helpers for consistent API responses
 */

const successResponse = (res, data = null, statusCode = 200, message = 'Success') => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

const errorResponse = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
    timestamp: new Date().toISOString(),
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse,
};
```

### Step 4.4: Create Middleware

**Create `src/middleware/validateRequest.js`:**
```javascript
const { body, validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

/**
 * Validation rules for product creation/update
 */
const productValidationRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Product name must be between 2 and 100 characters'),
  
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number')
    .notEmpty()
    .withMessage('Price is required'),
  
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['electronics', 'clothing', 'books', 'food', 'toys', 'other'])
    .withMessage('Invalid category'),
  
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  
  body('imageUrl')
    .optional()
    .isURL()
    .withMessage('Image URL must be a valid URL'),
];

/**
 * Middleware to validate product data
 */
const validateProduct = [
  ...productValidationRules,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(err => err.msg);
      return errorResponse(res, 'Validation failed', 400, errorMessages);
    }
    next();
  },
];

module.exports = {
  validateProduct,
  productValidationRules,
};
```

**Create `src/middleware/errorHandler.js`:**
```javascript
const { errorResponse } = require('../utils/response');

/**
 * Global error handler middleware
 * Must be the last middleware in the chain
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error('Error:', err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Server Error';

  return errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
```

**Create `src/middleware/notFound.js`:**
```javascript
const { errorResponse } = require('../utils/response');

/**
 * 404 Not Found middleware
 * Must be placed after all routes but before error handler
 */
const notFound = (req, res, next) => {
  return errorResponse(
    res,
    `Route ${req.originalUrl} not found`,
    404
  );
};

module.exports = notFound;
```

---

## 5. Best Practices

### 5.1: REST API Design Principles

**Resource Naming:**
- ✅ Use nouns, not verbs: `/products` not `/getProducts`
- ✅ Use plural nouns: `/products` not `/product`
- ✅ Use lowercase with hyphens: `/api/v1/user-profiles`
- ✅ Avoid deep nesting: `/products/:id/reviews` (max 2 levels)

**HTTP Methods:**
- `GET`: Retrieve data (idempotent, safe)
- `POST`: Create new resource
- `PUT`: Full update (idempotent)
- `PATCH`: Partial update (idempotent)
- `DELETE`: Remove resource (idempotent)

**HTTP Status Codes:**
- `200 OK`: Successful GET, PUT, PATCH, DELETE
- `201 Created`: Successful POST
- `204 No Content`: Successful DELETE (no body)
- `400 Bad Request`: Client error (validation)
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource doesn't exist
- `409 Conflict`: Duplicate resource
- `500 Internal Server Error`: Server error

### 5.2: Separation of Concerns

**Three-Layer Architecture:**

1. **Routes Layer** (`routers/`)
   - Define endpoints
   - Map HTTP methods to controllers
   - Apply middleware

2. **Controller Layer** (`controllers/`)
   - Handle request/response
   - Call service layer
   - Return appropriate status codes

3. **Model Layer** (`models/`)
   - Define data structure
   - Database operations
   - Business logic validation

### 5.3: Error Handling

**Consistent Error Responses:**
```javascript
{
  "success": false,
  "message": "Error message",
  "errors": ["Detailed error 1", "Detailed error 2"],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Try-Catch in Async Functions:**
- Always use try-catch in async controllers
- Pass errors to `next()` middleware
- Use global error handler

### 5.4: Validation

**Input Validation:**
- Validate at route level (express-validator)
- Validate at model level (Mongoose validators)
- Sanitize user input
- Return clear error messages

### 5.5: Security Best Practices

1. **Environment Variables**: Never commit secrets
2. **Helmet**: Security headers
3. **CORS**: Configure allowed origins
4. **Rate Limiting**: Prevent abuse (add `express-rate-limit`)
5. **Input Sanitization**: Prevent injection attacks
6. **Authentication**: Protect sensitive routes

### 5.6: API Versioning

**URL Versioning:**
```
/api/v1/products
/api/v2/products
```

**Benefits:**
- Backward compatibility
- Gradual migration
- Clear deprecation path

---

## 6. Testing the API

### Step 6.1: Start MongoDB

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI in .env
```

### Step 6.2: Start the Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

### Step 6.3: Test Endpoints

**Using cURL:**

```bash
# Health check
curl http://localhost:5000/health

# Get all products
curl http://localhost:5000/api/v1/products

# Get products with filters
curl "http://localhost:5000/api/v1/products?category=electronics&minPrice=10&maxPrice=100"

# Get single product
curl http://localhost:5000/api/v1/products/PRODUCT_ID

# Create product
curl -X POST http://localhost:5000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "description": "High-performance laptop for development",
    "price": 999.99,
    "category": "electronics",
    "stock": 50
  }'

# Update product (PUT - full update)
curl -X PUT http://localhost:5000/api/v1/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Laptop",
    "description": "Updated description",
    "price": 1099.99,
    "category": "electronics",
    "stock": 45
  }'

# Partial update (PATCH)
curl -X PATCH http://localhost:5000/api/v1/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "price": 899.99
  }'

# Delete product
curl -X DELETE http://localhost:5000/api/v1/products/PRODUCT_ID
```

**Using Postman or Thunder Client:**
1. Import the endpoints
2. Test each CRUD operation
3. Verify status codes and responses

**Example Request Body (POST/PUT):**
```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse with long battery life",
  "price": 29.99,
  "category": "electronics",
  "stock": 100,
  "imageUrl": "https://example.com/mouse.jpg"
}
```

---

## 📚 Additional Resources

### Next Steps:
1. Add authentication/authorization (JWT)
2. Implement pagination helper
3. Add request logging
4. Set up API documentation (Swagger/OpenAPI)
5. Add unit and integration tests
6. Implement caching (Redis)
7. Add rate limiting
8. Set up CI/CD pipeline

### Recommended Packages:
- `express-rate-limit`: Rate limiting
- `swagger-ui-express`: API documentation
- `jest`: Testing framework
- `supertest`: API testing
- `winston`: Advanced logging

---

## 🎯 Summary

You've learned:
- ✅ Project setup and dependency management
- ✅ Scalable folder structure
- ✅ Mongoose schema definition with validation
- ✅ RESTful route implementation
- ✅ Controller pattern with proper error handling
- ✅ Middleware for validation and error handling
- ✅ Best practices for API design
- ✅ HTTP status codes and response formatting

**Your API is now ready for production with proper structure, validation, and error handling!**
