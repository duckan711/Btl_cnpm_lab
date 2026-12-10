# Lab Desk – Giao diện Quản trị (Thành viên 5, nhánh `feat/ui-admin`)

Next.js 14 (App Router, Server Actions) + SQLite (`better-sqlite3`).

## Chạy thử
```bash
cp .env.example .env     # DB_PATH trỏ tới file .db (mặc định ./lab.db)
npm install
npm run db:init          # chỉ khi chưa có .db: tạo file mẫu để thử
npm run dev              # http://localhost:3000
```
Dùng file `.db` thật của nhóm: sửa `DB_PATH` trong `.env` trỏ tới file đó (không chạy `db:init`).
Nếu tên bảng/cột khác, chỉnh các câu SQL trong `src/app/actions.ts` và các `page.tsx`.

## Chức năng (khớp bảng phân công)
| Trang | Việc |
|---|---|
| `/` | Dashboard: phòng, đơn chờ duyệt, phiếu quá hạn, phí chưa thu, thiết bị sắp hết |
| `/bookings` | Duyệt / từ chối đơn đặt lịch (kiểm tra trùng giờ + phòng bảo trì) |
| `/handover` | Bàn giao (trừ tồn) và thu hồi (ghi nhận nguyên vẹn / hỏng / mất) |
| `/penalties` | Phí phạt tự tính, xác nhận đã thu |
| `/catalog` | Thêm phòng, bật/tắt bảo trì, thêm thiết bị, chỉnh số lượng |

Logic nghiệp vụ nằm ở `src/app/actions.ts`; công thức phạt ở `src/lib/penalty.ts` (hàm thuần, dễ viết Jest test).

## Đẩy lên Git
```bash
git checkout -b feat/ui-admin
git add .
git commit -m "feat(admin): dashboard, duyệt đặt lịch, bàn giao/thu hồi, phí phạt, danh mục"
git push -u origin feat/ui-admin
# Sau đó mở Pull Request vào main trên GitHub để Scrum Master review
```
