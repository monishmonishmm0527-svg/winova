const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  company: { type: String, required: true },
  productName: { type: String, required: true },
  batchNo: { type: String, required: true },
  productType: { type: String },
  totalQty: { type: String, required: true },
  items: { type: Array, required: true },
  total: { type: Number, required: true },
  stage: { type: String, required: true, default: 'pending' },
  createdAt: { type: String, required: true },
  log: { type: Array, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
