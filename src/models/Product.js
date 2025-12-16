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
