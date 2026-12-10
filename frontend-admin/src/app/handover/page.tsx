import { nowIso, query } from "@/lib/db";
import { handoverItem, returnItem } from "../actions";
import { Badge, Empty, ErrorBanner } from "@/components/ui";
import { fmtDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Handover({ searchParams }: { searchParams: { error?: string } }) {
  const waiting = query(`
    select b.id, b.qty, b.requested_at, e.name eq, e.available_qty, u.full_name who
    from borrow_items b join equipments e on e.id=b.equipment_id join users u on u.id=b.user_id
    where b.status='requested' order by b.requested_at`);
  const out = query(`
    select b.id, b.qty, b.borrowed_at, b.due_at, (b.due_at < ?1) late, e.name eq, u.full_name who
    from borrow_items b join equipments e on e.id=b.equipment_id join users u on u.id=b.user_id
    where b.status='borrowed' order by b.due_at`, [nowIso()]);

  return (
    <>
      <h1>Bàn giao & thu hồi thiết bị</h1>
      <p className="sub">Bàn giao sẽ trừ tồn kho. Khi thu hồi, chọn tình trạng thiết bị; phí trả muộn, hư hỏng hoặc mất được tính tự động.</p>
      <ErrorBanner code={searchParams.error} />

      <h2>Chờ bàn giao</h2>
      {waiting.length === 0 ? <Empty>Không có phiếu nào đang chờ bàn giao.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Người mượn</th><th>Thiết bị</th><th className="num">Số lượng</th><th className="num">Tồn kho</th><th>Bàn giao</th></tr></thead>
          <tbody>{waiting.map((r) => (
            <tr key={r.id}>
              <td>{r.who}</td><td>{r.eq}</td><td className="num">{r.qty}</td>
              <td className="num">{r.available_qty}</td>
              <td>
                <form action={handoverItem} className="inline">
                  <input type="hidden" name="id" value={r.id} />
                  <label className="small" htmlFor={`d${r.id}`}>Mượn</label>
                  <input id={`d${r.id}`} name="days" type="number" min={1} max={60} defaultValue={7} style={{ width: 64 }} />
                  <span className="small">ngày</span>
                  <button disabled={r.available_qty < r.qty}>Bàn giao</button>
                </form>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}

      <h2>Đang cho mượn</h2>
      {out.length === 0 ? <Empty>Hiện không có thiết bị nào đang được mượn.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Người mượn</th><th>Thiết bị</th><th className="num">SL</th><th>Hạn trả</th><th>Tình trạng</th><th>Thu hồi</th></tr></thead>
          <tbody>{out.map((r) => (
            <tr key={r.id} className={r.late ? "late" : ""}>
              <td>{r.who}</td><td>{r.eq}</td><td className="num">{r.qty}</td>
              <td>{fmtDateTime(r.due_at)}</td>
              <td>{r.late ? <Badge status="overdue" /> : <Badge status="borrowed" />}</td>
              <td>
                <form action={returnItem} className="inline">
                  <input type="hidden" name="id" value={r.id} />
                  <select name="condition" aria-label="Tình trạng thiết bị khi trả" defaultValue="good">
                    <option value="good">Nguyên vẹn</option>
                    <option value="damaged">Hư hỏng</option>
                    <option value="lost">Mất</option>
                  </select>
                  <button>Thu hồi</button>
                </form>
              </td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
