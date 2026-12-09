const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema({
  assetCode: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  totalQty: { type: Number, required: true, min: 0 },
  availableQty: { type: Number, required: true, min: 0 },
  replacementPrice: { type: Number, required: true, default: 200000 }
}, { timestamps: true });

module.exports = mongoose.model('Equipment', equipmentSchema);