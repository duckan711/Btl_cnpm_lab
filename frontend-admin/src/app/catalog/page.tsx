import { query } from "@/lib/db";
import { addEquipment, addLab, adjustEquipmentStock, toggleLabStatus } from "../actions";
import { Badge, ErrorBanner } from "@/components/ui";
import { vnd } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Catalog({ searchParams }: { searchParams: { error?: string } }) {
  const labs = query(`select id, name, location, capacity, status from labs order by id`);
  const eqs = query(`select id, name, category, unit_price, total_qty, available_qty from equipments order by category, name`);

  return (
    <>
      <h1>Phòng & thiết bị</h1>
      <p className="sub">Quản lý danh mục. Đưa phòng vào bảo trì sẽ chặn duyệt đặt lịch mới cho phòng đó.</p>
      <ErrorBanner code={searchParams.error} />

      <h2>Phòng Lab</h2>
      <div className="wrap"><table>
        <thead><tr><th>Tên phòng</th><th>Vị trí</th><th className="num">Sức chứa</th><th>Trạng thái</th><th></th></tr></thead>
        <tbody>{labs.map((l) => (
          <tr key={l.id}>
            <td>{l.name}</td><td>{l.location}</td><td className="num">{l.capacity}</td><td><Badge status={l.status} /></td>
            <td><form action={toggleLabStatus}><input type="hidden" name="id" value={l.id} />
              <button className="ghost">{l.status === "active" ? "Chuyển sang bảo trì" : "Mở lại phòng"}</button></form></td>
          </tr>
        ))}</tbody>
      </table></div>
      <form action={addLab} className="row">
        <label>Tên phòng<input name="name" required /></label>
        <label>Vị trí<input name="location" required /></label>
        <label>Sức chứa<input name="capacity" type="number" min={1} defaultValue={30} required style={{ width: 90 }} /></label>
        <button>Thêm phòng</button>
      </form>

      <h2>Thiết bị</h2>
      <div className="wrap"><table>
        <thead><tr><th>Tên thiết bị</th><th>Loại</th><th className="num">Giá trị</th><th className="num">Còn</th><th className="num">Tổng</th><th>Điều chỉnh số lượng</th></tr></thead>
        <tbody>{eqs.map((e) => (
          <tr key={e.id}>
            <td>{e.name}</td><td>{e.category}</td><td className="num">{vnd(e.unit_price)}</td>
            <td className="num">{e.available_qty}</td><td className="num">{e.total_qty}</td>
            <td>
              <form action={adjustEquipmentStock} className="inline">
                <input type="hidden" name="id" value={e.id} />
                <select name="delta" aria-label="Thay đổi số lượng" defaultValue="1">
                  <option value="1">Nhập thêm 1</option><option value="5">Nhập thêm 5</option>
                  <option value="-1">Giảm 1</option><option value="-5">Giảm 5</option>
                </select>
                <button className="ghost">Áp dụng</button>
              </form>
            </td>
          </tr>
        ))}</tbody>
      </table></div>
      <form action={addEquipment} className="row">
        <label>Tên thiết bị<input name="name" required /></label>
        <label>Loại<input name="category" required /></label>
        <label>Giá trị (₫)<input name="price" type="number" min={0} step={1000} defaultValue={0} style={{ width: 120 }} /></label>
        <label>Số lượng<input name="qty" type="number" min={0} defaultValue={1} style={{ width: 90 }} /></label>
        <button>Thêm thiết bị</button>
      </form>
    </>
  );
}
