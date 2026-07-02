const mongoose = require('mongoose');

const stockItemSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  cat: { type: String, required: true },
  qty: { type: Number, required: true, default: 0 },
  unit: { type: String, required: true },
  unitPrice: { type: Number, required: true, default: 0 },
  gstRate: { type: Number, required: true, default: 0 },
  supplier: { type: String, required: false, default: "" },
  minStock: { type: Number, required: true, default: 0 },
  hazard: { type: String, required: true },
  location: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('StockItem', stockItemSchema);
