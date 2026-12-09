const { checkLabConflict, createBooking } = require('../src/services/bookingService');
const Booking = require('../src/models/Booking');
const Lab = require('../src/models/Lab');
const Equipment = require('../src/models/Equipment');

jest.mock('../src/models/Booking');
jest.mock('../src/models/Lab');
jest.mock('../src/models/Equipment');

describe('BookingService - Kiểm tra trùng lịch & Đặt phòng', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('TC01: Báo lỗi nếu thời gian kết thúc nhỏ hơn hoặc bằng thời gian bắt đầu', async () => {
    await expect(
      checkLabConflict('lab1', '2026-12-10T10:00:00Z', '2026-12-10T09:00:00Z')
    ).rejects.toThrow('Thời gian kết thúc phải sau thời gian bắt đầu');
  });

  test('TC02: Trả về true nếu phát hiện đơn trùng khung giờ trong DB', async () => {
    Booking.findOne.mockResolvedValue({ _id: 'existing_booking_id' });
    const result = await checkLabConflict('lab1', '2026-12-10T08:00:00Z', '2026-12-10T10:00:00Z');
    expect(result).toBe(true);
  });

  test('TC03: Trả về false nếu phòng trống trong khung giờ đó', async () => {
    Booking.findOne.mockResolvedValue(null);
    const result = await checkLabConflict('lab1', '2026-12-10T08:00:00Z', '2026-12-10T10:00:00Z');
    expect(result).toBe(false);
  });

  test('TC04: Chặn đặt phòng nếu phòng đang bảo trì (MAINTENANCE)', async () => {
    Lab.findById.mockResolvedValue({ _id: 'lab1', status: 'MAINTENANCE' });
    await expect(
      createBooking({
        userId: 'u1',
        labId: 'lab1',
        startTime: '2026-12-10T08:00:00Z',
        endTime: '2026-12-10T10:00:00Z',
        purpose: 'Thực hành'
      })
    ).rejects.toThrow('Phòng Lab hiện đang bảo trì, không thể đặt');
  });

  test('TC05: Tạo đơn đặt phòng thành công khi phòng trống và thiết bị đủ số lượng', async () => {
    Lab.findById.mockResolvedValue({ _id: 'lab1', status: 'AVAILABLE' });
    Booking.findOne.mockResolvedValue(null);
    Equipment.findById.mockResolvedValue({ _id: 'eq1', name: 'Arduino', availableQty: 10 });
    Booking.create.mockResolvedValue({ _id: 'new_booking', status: 'PENDING' });

    const res = await createBooking({
      userId: 'u1',
      labId: 'lab1',
      startTime: '2026-12-10T08:00:00Z',
      endTime: '2026-12-10T10:00:00Z',
      purpose: 'Thực hành IoT',
      borrowItems: [{ equipmentId: 'eq1', quantity: 2 }]
    });

    expect(res.status).toBe('PENDING');
    expect(Booking.create).toHaveBeenCalledTimes(1);
  });
});