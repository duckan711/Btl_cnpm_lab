import Link from "next/link";
import { nowIso, query } from "@/lib/db";
import { Badge, Empty } from "@/components/ui";
import { fmtDateTime, vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const now = nowIso();
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const from = d0.toISOString();
  const to = new Date(d0.getTime() + 2 * 86_400_000).toISOString();
  const [s] = query(`
    select
      (select count(*) from labs where status='active') labs_active,
      (select count(*) from labs) labs_total,
      (select count(*) from bookings where status='pending') pending,
      (select count(*) from borrow_items where status='requested') waiting,
      (select count(*) from borrow_items where status='borrowed') out_now,
      (select count(*) from borrow_items where status='borrowed' and due_at < ?1) overdue,
      (select coalesce(sum(amount),0) from penalties where status='unpaid') unpaid`, [now]);
  const today = query(`
    select b.id, b.start_time, b.end_time, b.status, l.name lab, u.full_name who
    from bookings b join labs l on l.id=b.lab_id join users u on u.id=b.user_id
    where b.status in ('approved','pending') and b.start_time >= ?1 and b.start_time < ?2
    order by b.start_time`, [from, to]);
  const low = query(`
    select id, name, available_qty, total_qty from equipments
    where total_qty > 0 and available_qty * 1.0 / total_qty <= 0.3 order by available_qty * 1.0 / total_qty`);

  return (
    <>
      <h1>Tổng quan</h1>
      <p className="sub">Tình trạng phòng Lab và thiết bị tại thời điểm hiện tại.</p>
      <div className="stats">
        <Link href="/catalog" className="stat"><b>{s.labs_active}/{s.labs_total}</b><span>Phòng đang hoạt động</span></Link>
        <Link href="/bookings" className={`stat ${s.pending ? "attn" : ""}`}><b>{s.pending}</b><span>Đơn đặt lịch chờ duyệt</span></Link>
        <Link href="/handover" className={`stat ${s.waiting ? "attn" : ""}`}><b>{s.waiting}</b><span>Phiếu chờ bàn giao</span></Link>
        <Link href="/handover" className="stat"><b>{s.out_now}</b><span>Thiết bị đang cho mượn</span></Link>
        <Link href="/handover" className={`stat ${s.overdue ? "alert" : ""}`}><b>{s.overdue}</b><span>Phiếu quá hạn</span></Link>
        <Link href="/penalties" className={`stat ${s.unpaid ? "alert" : ""}`}><b>{vnd(s.unpaid)}</b><span>Phí phạt chưa thu</span></Link>
      </div>

      <h2>Lịch phòng hôm nay và ngày mai</h2>
      {today.length === 0 ? <Empty>Chưa có lịch đặt phòng nào trong 2 ngày tới.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Phòng</th><th>Người đặt</th><th>Bắt đầu</th><th>Kết thúc</th><th>Trạng thái</th></tr></thead>
          <tbody>{today.map((b) => (
            <tr key={b.id}><td>{b.lab}</td><td>{b.who}</td><td>{fmtDateTime(b.start_time)}</td><td>{fmtDateTime(b.end_time)}</td><td><Badge status={b.status} /></td></tr>
          ))}</tbody>
        </table></div>
      )}

      <h2>Thiết bị sắp hết</h2>
      {low.length === 0 ? <Empty>Tất cả thiết bị còn trên 30% số lượng.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Thiết bị</th><th className="num">Còn</th><th className="num">Tổng</th></tr></thead>
          <tbody>{low.map((e) => (
            <tr key={e.id}><td>{e.name}</td><td className="num">{e.available_qty}</td><td className="num">{e.total_qty}</td></tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
