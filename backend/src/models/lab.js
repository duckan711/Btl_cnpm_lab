const mongoose = require('mongoose');

const labSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true },
  roomName: { type: String, required: true },
  capacity: { type: Number, required: true },
  status: { type: String, enum: ['AVAILABLE', 'MAINTENANCE'], default: 'AVAILABLE' }
}, { timestamps: true });

module.exports = mongoose.model('Lab', labSchema);