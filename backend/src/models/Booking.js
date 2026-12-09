const mongoose = require('mongoose');

const borrowItemSchema = new mongoose.Schema({
  equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  quantity: { type: Number, required: true, min: 1 },
  returnedQty: { type: Number, default: 0 },
  returnCondition: { type: String, enum: ['PENDING', 'GOOD', 'DAMAGED', 'LOST'], default: 'PENDING' }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  labId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lab', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  purpose: { type: String, required: true },
  status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'], default: 'PENDING' },
  actualReturnTime: { type: Date },
  borrowItems: [borrowItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);