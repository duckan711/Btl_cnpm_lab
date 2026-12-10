import Link from "next/link";
import { query } from "@/lib/db";
import { approveBooking, rejectBooking } from "../actions";
import { Badge, Empty, ErrorBanner } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
const TABS = [["pending", "Chờ duyệt"], ["approved", "Đã duyệt"], ["rejected", "Từ chối"]] as const;

export default async function Bookings({ searchParams }: { searchParams: { status?: string; error?: string } }) {
  const status = TABS.some(([k]) => k === searchParams.status) ? searchParams.status! : "pending";
  const rows = query(`
    select b.id, b.start_time, b.end_time, b.purpose, b.status, b.reject_reason, l.name lab, u.full_name who, u.role
    from bookings b join labs l on l.id=b.lab_id join users u on u.id=b.user_id
    where b.status=?1 order by b.start_time`, [status]);

  return (
    <>
      <h1>Duyệt đặt lịch</h1>
      <p className="sub">Khi duyệt, hệ thống kiểm tra phòng không trùng khung giờ với lịch đã duyệt và không đang bảo trì.</p>
      <ErrorBanner code={searchParams.error} />
      <div className="tabs">
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/bookings?status=${k}`} className={status === k ? "on" : ""}>{label}</Link>
        ))}
      </div>
      {rows.length === 0 ? <Empty>Không có đơn nào ở trạng thái này.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Phòng</th><th>Người đặt</th><th>Thời gian</th><th>Mục đích</th><th>Trạng thái</th>{status === "pending" && <th>Thao tác</th>}</tr></thead>
          <tbody>{rows.map((b) => (
            <tr key={b.id}>
              <td>{b.lab}</td>
              <td>{b.who}<div className="small">{b.role === "lecturer" ? "Giảng viên" : "Sinh viên"}</div></td>
              <td>{fmtDateTime(b.start_time)} – {fmtDateTime(b.end_time)}</td>
              <td>{b.purpose}{b.reject_reason && <div className="small">Lý do từ chối: {b.reject_reason}</div>}</td>
              <td><Badge status={b.status} /></td>
              {status === "pending" && (
                <td><div className="actions">
                  <form action={approveBooking}><input type="hidden" name="id" value={b.id} /><button>Duyệt đơn</button></form>
                  <form action={rejectBooking} className="inline">
                    <input type="hidden" name="id" value={b.id} />
                    <input name="reason" placeholder="Lý do từ chối" aria-label="Lý do từ chối" />
                    <button className="danger">Từ chối</button>
                  </form>
                </div></td>
              )}
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
