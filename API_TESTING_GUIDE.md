# API Testing Guide

Quick reference for testing the Product CRUD API.

## Prerequisites

1. **MongoDB Running**: Make sure MongoDB is running locally or update `.env` with your MongoDB Atlas connection string.

2. **Environment Variables**: Create a `.env` file with:
   ```
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/products-api
   ```

3. **Start the Server**:
   ```bash
   npm run dev
   ```

## API Endpoints

Base URL: `http://localhost:5000/api/v1`

### 1. Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "OK",
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### 2. Get All Products
```bash
GET /api/v1/products
```

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `category` - Filter by category (electronics, clothing, books, food, toys, other)
- `minPrice` - Minimum price filter
- `maxPrice` - Maximum price filter
- `inStock` - Filter by stock status (true/false)
- `search` - Text search in name/description
- `sort` - Sort field (default: createdAt)
- `order` - Sort order (asc/desc, default: desc)

**Example:**
```bash
curl "http://localhost:5000/api/v1/products?category=electronics&minPrice=10&maxPrice=100&page=1&limit=5"
```

---

### 3. Get Single Product
```bash
GET /api/v1/products/:id
```

**Example:**
```bash
curl http://localhost:5000/api/v1/products/507f1f77bcf86cd799439011
```

---

### 4. Create Product
```bash
POST /api/v1/products
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse with long battery life and precision tracking",
  "price": 29.99,
  "category": "electronics",
  "stock": 100,
  "imageUrl": "https://example.com/mouse.jpg"
}
```

**Example:**
```bash
curl -X POST http://localhost:5000/api/v1/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Mouse",
    "description": "Ergonomic wireless mouse with long battery life",
    "price": 29.99,
    "category": "electronics",
    "stock": 100
  }'
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "product": {
      "_id": "...",
      "name": "Wireless Mouse",
      "description": "...",
      "price": 29.99,
      "category": "electronics",
      "stock": 100,
      "inStock": true,
      "createdAt": "...",
      "updatedAt": "..."
    }
  },
  "timestamp": "..."
}
```

---

### 5. Update Product (Full Update - PUT)
```bash
PUT /api/v1/products/:id
Content-Type: application/json
```

**Request Body:** (All fields required)
```json
{
  "name": "Updated Wireless Mouse",
  "description": "Updated description",
  "price": 34.99,
  "category": "electronics",
  "stock": 90,
  "imageUrl": "https://example.com/new-mouse.jpg"
}
```

**Example:**
```bash
curl -X PUT http://localhost:5000/api/v1/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Mouse",
    "description": "Updated description",
    "price": 34.99,
    "category": "electronics",
    "stock": 90
  }'
```

---

### 6. Partial Update (PATCH)
```bash
PATCH /api/v1/products/:id
Content-Type: application/json
```

**Request Body:** (Only include fields to update)
```json
{
  "price": 24.99,
  "stock": 50
}
```

**Example:**
```bash
curl -X PATCH http://localhost:5000/api/v1/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "price": 24.99
  }'
```

---

### 7. Delete Product
```bash
DELETE /api/v1/products/:id
```

**Example:**
```bash
curl -X DELETE http://localhost:5000/api/v1/products/PRODUCT_ID
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Product deleted successfully",
  "data": null,
  "timestamp": "..."
}
```

---

## HTTP Status Codes

- `200 OK` - Successful GET, PUT, PATCH, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Validation error or invalid input
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Duplicate resource (e.g., product name already exists)
- `500 Internal Server Error` - Server error

---

## Error Response Format

```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Detailed error 1", "Detailed error 2"],
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Example Test Sequence

1. **Create a product:**
   ```bash
   curl -X POST http://localhost:5000/api/v1/products \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Laptop",
       "description": "High-performance laptop for development work",
       "price": 999.99,
       "category": "electronics",
       "stock": 50
     }'
   ```
   Copy the `_id` from the response.

2. **Get all products:**
   ```bash
   curl http://localhost:5000/api/v1/products
   ```

3. **Get single product:**
   ```bash
   curl http://localhost:5000/api/v1/products/YOUR_PRODUCT_ID
   ```

4. **Update product:**
   ```bash
   curl -X PATCH http://localhost:5000/api/v1/products/YOUR_PRODUCT_ID \
     -H "Content-Type: application/json" \
     -d '{"price": 899.99}'
   ```

5. **Delete product:**
   ```bash
   curl -X DELETE http://localhost:5000/api/v1/products/YOUR_PRODUCT_ID
   ```

---

## Using Postman or Thunder Client

1. Import the collection or create requests manually
2. Set base URL: `http://localhost:5000`
3. For POST/PUT/PATCH requests, set header: `Content-Type: application/json`
4. Add request body in JSON format
5. Test each endpoint and verify responses

---

## Validation Rules

**Product Name:**
- Required
- 2-100 characters

**Description:**
- Required
- 10-1000 characters

**Price:**
- Required
- Must be a positive number (≥ 0)

**Category:**
- Required
- Must be one of: `electronics`, `clothing`, `books`, `food`, `toys`, `other`

**Stock:**
- Required
- Must be a non-negative integer (≥ 0)

**Image URL:**
- Optional
- Must be a valid HTTP/HTTPS URL if provided

---

## Tips

- Use `npm run dev` for development (auto-restart on file changes)
- Check MongoDB connection in console logs
- All timestamps are in ISO 8601 format
- The `inStock` field is automatically updated based on `stock` value
- Products are indexed for faster text search
