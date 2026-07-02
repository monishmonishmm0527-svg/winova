const mongoose = require('mongoose');

const stockHistorySchema = new mongoose.Schema({
  stockId: { type: String, required: true },
  action: { type: String, required: true, enum: ['created', 'updated', 'deleted', 'adjusted'] },
  changes: { type: mongoose.Schema.Types.Mixed, default: {} },
  name: { type: String },
  timestamp: { type: Date, default: () => new Date() }
}, { timestamps: true });

module.exports = mongoose.model('StockHistory', stockHistorySchema);
