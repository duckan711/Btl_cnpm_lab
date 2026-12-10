// Tạo file SQLite mới kèm dữ liệu mẫu để chạy thử. KHÔNG dùng lên file .db thật của nhóm.
import Database from "better-sqlite3";
import fs from "node:fs";

const file = process.env.DB_PATH ?? "./lab.db";
if (fs.existsSync(file)) { console.error(`${file} đã tồn tại, dừng để tránh ghi đè. Xoá file nếu muốn tạo lại.`); process.exit(1); }
const db = new Database(file);
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, full_name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('student','lecturer','admin')));
CREATE TABLE labs (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, location TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0), status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','maintenance')));
CREATE TABLE equipments (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL,
  unit_price INTEGER NOT NULL DEFAULT 0, total_qty INTEGER NOT NULL CHECK (total_qty >= 0),
  available_qty INTEGER NOT NULL CHECK (available_qty >= 0), CHECK (available_qty <= total_qty));
CREATE TABLE bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
  lab_id INTEGER NOT NULL REFERENCES labs(id), start_time TEXT NOT NULL, end_time TEXT NOT NULL, purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
  reject_reason TEXT, CHECK (end_time > start_time));
CREATE TABLE borrow_items (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
  equipment_id INTEGER NOT NULL REFERENCES equipments(id), qty INTEGER NOT NULL CHECK (qty > 0),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','borrowed','returned')),
  requested_at TEXT NOT NULL, borrowed_at TEXT, due_at TEXT, returned_at TEXT,
  condition TEXT CHECK (condition IN ('good','damaged','lost')));
CREATE TABLE penalties (id INTEGER PRIMARY KEY AUTOINCREMENT, borrow_item_id INTEGER NOT NULL REFERENCES borrow_items(id),
  user_id INTEGER NOT NULL REFERENCES users(id), reason TEXT NOT NULL CHECK (reason IN ('overdue','damaged','lost')),
  amount INTEGER NOT NULL CHECK (amount > 0), status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','paid')),
  created_at TEXT NOT NULL, paid_at TEXT);
CREATE INDEX idx_bookings_lab_time ON bookings (lab_id, start_time, end_time);
`);

const H = 3600e3, D = 24 * H;
const now = Date.now();
const iso = (ms) => new Date(ms).toISOString();
const day0 = new Date(); day0.setHours(0, 0, 0, 0);
const at = (days, hour) => iso(day0.getTime() + days * D + hour * H);

const ins = (sql, rows) => { const s = db.prepare(sql); rows.forEach((r) => s.run(...r)); };
ins(`INSERT INTO users (full_name,email,role) VALUES (?,?,?)`, [
  ["Nguyễn Văn An", "an.nv@sv.edu.vn", "student"], ["Trần Thị Bình", "binh.tt@sv.edu.vn", "student"],
  ["TS. Lê Quang Huy", "huy.lq@edu.vn", "lecturer"], ["Phạm Minh Châu", "chau.pm@edu.vn", "admin"]]);
ins(`INSERT INTO labs (name,location,capacity,status) VALUES (?,?,?,?)`, [
  ["Lab Mạng máy tính", "A2-301", 40, "active"], ["Lab IoT & Nhúng", "A2-305", 30, "active"], ["Lab Thực hành CSDL", "B1-202", 50, "maintenance"]]);
ins(`INSERT INTO equipments (name,category,unit_price,total_qty,available_qty) VALUES (?,?,?,?,?)`, [
  ["Raspberry Pi 4", "Vi điều khiển", 1500000, 12, 9], ["Arduino Uno R3", "Vi điều khiển", 250000, 30, 27],
  ["Router Cisco 2911", "Thiết bị mạng", 6000000, 6, 5], ["Oscilloscope Rigol", "Đo lường", 8000000, 4, 4],
  ["Bộ cảm biến DHT22", "Cảm biến", 90000, 40, 38]]);
ins(`INSERT INTO bookings (user_id,lab_id,start_time,end_time,purpose,status,reject_reason) VALUES (?,?,?,?,?,?,?)`, [
  [3, 1, at(1, 7), at(1, 11), "Thực hành môn Mạng máy tính, lớp K68", "pending", null],
  [1, 2, at(2, 13), at(2, 16), "Làm đồ án IoT nhóm 4 người", "pending", null],
  [2, 2, at(0, 9), at(0, 12), "Ôn tập thực hành vi điều khiển", "approved", null],
  [1, 1, at(-1, 8), at(-1, 10), "Cấu hình VLAN", "rejected", "Phòng đã có lịch bảo trì"]]);
ins(`INSERT INTO borrow_items (user_id,equipment_id,qty,status,requested_at,borrowed_at,due_at) VALUES (?,?,?,?,?,?,?)`, [
  [1, 1, 2, "borrowed", iso(now - 10 * D), iso(now - 10 * D), iso(now - 3 * D)],
  [2, 2, 3, "borrowed", iso(now - 2 * D), iso(now - 2 * D), iso(now + 5 * D)],
  [3, 3, 1, "borrowed", iso(now - 1 * D), iso(now - 1 * D), iso(now + 6 * D)],
  [2, 5, 2, "requested", iso(now), null, null],
  [1, 4, 1, "requested", iso(now), null, null]]);
console.log(`Đã tạo ${file} với dữ liệu mẫu.`);
