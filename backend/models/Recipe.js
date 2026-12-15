const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  yieldUnit: { type: String, enum: ['L', 'ml', 'kg', 'g', 'pcs'] },
  lines: { type: Array, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Recipe', recipeSchema);
