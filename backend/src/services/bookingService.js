const Booking = require('../models/Booking');
const Lab = require('../models/Lab');
const Equipment = require('../models/Equipment');

async function checkLabConflict(labId, startTime, endTime) {
  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error('Định dạng thời gian không hợp lệ');
  }
  if (start >= end) {
    throw new Error('Thời gian kết thúc phải sau thời gian bắt đầu');
  }

  const conflictingBooking = await Booking.findOne({
    labId,
    status: { $in: ['PENDING', 'APPROVED'] },
    startTime: { $lt: end },
    endTime: { $gt: start }
  });

  return Boolean(conflictingBooking);
}

async function createBooking({ userId, labId, startTime, endTime, purpose, borrowItems = [] }) {
  const lab = await Lab.findById(labId);
  if (!lab) {
    throw new Error('Phòng Lab không tồn tại');
  }
  if (lab.status !== 'AVAILABLE') {
    throw new Error('Phòng Lab hiện đang bảo trì, không thể đặt');
  }

  const isConflict = await checkLabConflict(labId, startTime, endTime);
  if (isConflict) {
    throw new Error('Phòng Lab đã có người đặt trong khung giờ này');
  }

  for (const item of borrowItems) {
    const eq = await Equipment.findById(item.equipmentId);
    if (!eq || eq.availableQty < item.quantity) {
      throw new Error(`Thiết bị ${eq ? eq.name : item.equipmentId} không đủ số lượng tồn kho`);
    }
  }

  return await Booking.create({
    userId,
    labId,
    startTime,
    endTime,
    purpose,
    borrowItems
  });
}

module.exports = { checkLabConflict, createBooking };