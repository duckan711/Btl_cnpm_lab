import { query } from "@/lib/db";
import { confirmPenaltyPaid } from "../actions";
import { Badge, Empty } from "@/components/ui";
import { fmtDateTime, REASON_LABEL, vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Penalties() {
  const rows = query(`
    select p.id, p.reason, p.amount, p.status, p.created_at, p.paid_at, u.full_name who, e.name eq
    from penalties p join users u on u.id=p.user_id
    join borrow_items b on b.id=p.borrow_item_id join equipments e on e.id=b.equipment_id
    order by (p.status='unpaid') desc, p.created_at desc limit 100`);

  return (
    <>
      <h1>Phí phạt</h1>
      <p className="sub">Xác nhận khi người mượn đã nộp phí. Mức phạt: trả muộn 5.000 ₫/ngày/thiết bị, hư hỏng 50% giá trị, mất 100% giá trị.</p>
      {rows.length === 0 ? <Empty>Chưa phát sinh khoản phạt nào.</Empty> : (
        <div className="wrap"><table>
          <thead><tr><th>Người mượn</th><th>Thiết bị</th><th>Lý do</th><th className="num">Số tiền</th><th>Ngày lập</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>{rows.map((p) => (
            <tr key={p.id}>
              <td>{p.who}</td><td>{p.eq}</td><td>{REASON_LABEL[p.reason]}</td>
              <td className="num">{vnd(p.amount)}</td><td>{fmtDateTime(p.created_at)}</td>
              <td><Badge status={p.status} /></td>
              <td>{p.status === "unpaid" && (
                <form action={confirmPenaltyPaid}><input type="hidden" name="id" value={p.id} /><button>Xác nhận đã thu</button></form>
              )}</td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </>
  );
}
