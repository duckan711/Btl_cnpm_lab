"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { nowIso, query, run, tx } from "@/lib/db";
import { calcPenalties, Condition } from "@/lib/penalty";

const num = (f: FormData, k: string) => Number(f.get(k));
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (path: string, error?: string): never => redirect(error ? `${path}?error=${error}` : path);

/* ---------- Duyệt / từ chối đơn đặt lịch ---------- */
export async function approveBooking(f: FormData) {
  const id = num(f, "id");
  const [b] = query(`select lab_id, start_time, end_time from bookings where id=?1 and status='pending'`, [id]);
  if (!b) return back("/bookings");
  const [c] = query(
    `select count(*) n from bookings
     where lab_id=?1 and status='approved' and start_time < ?3 and end_time > ?2`,
    [b.lab_id, b.start_time, b.end_time]
  );
  if (c.n > 0) return back("/bookings", "conflict");
  const [lab] = query(`select status from labs where id=?1`, [b.lab_id]);
  if (lab.status !== "active") return back("/bookings", "maintenance");
  run(`update bookings set status='approved' where id=?1`, [id]);
  revalidatePath("/bookings"); revalidatePath("/");
  back("/bookings");
}

export async function rejectBooking(f: FormData) {
  const reason = str(f, "reason") || "Không nêu lý do";
  run(`update bookings set status='rejected', reject_reason=?2 where id=?1 and status='pending'`, [num(f, "id"), reason]);
  revalidatePath("/bookings"); revalidatePath("/");
  back("/bookings");
}

/* ---------- Bàn giao thiết bị ---------- */
export async function handoverItem(f: FormData) {
  const id = num(f, "id");
  const days = Math.max(1, num(f, "days") || 7);
  const err = tx(() => {
    const [it] = query(`select equipment_id, qty from borrow_items where id=?1 and status='requested'`, [id]);
    if (!it) return "notfound";
    const r = run(`update equipments set available_qty = available_qty - ?1 where id=?2 and available_qty >= ?1`, [it.qty, it.equipment_id]);
    if (r.changes === 0) return "stock";
    const now = new Date();
    const due = new Date(now.getTime() + days * 86_400_000);
    run(`update borrow_items set status='borrowed', borrowed_at=?2, due_at=?3 where id=?1`, [id, now.toISOString(), due.toISOString()]);
    return null;
  });
  revalidatePath("/handover"); revalidatePath("/catalog"); revalidatePath("/");
  back("/handover", err ?? undefined);
}

/* ---------- Thu hồi thiết bị + tính phí phạt ---------- */
export async function returnItem(f: FormData) {
  const id = num(f, "id");
  const condition = (str(f, "condition") || "good") as Condition;
  tx(() => {
    const [it] = query(
      `select b.user_id, b.equipment_id, b.qty, b.due_at, e.unit_price
       from borrow_items b join equipments e on e.id=b.equipment_id
       where b.id=?1 and b.status='borrowed'`, [id]);
    if (!it) return;
    const now = new Date();
    run(`update borrow_items set status='returned', returned_at=?2, condition=?3 where id=?1`, [id, now.toISOString(), condition]);
    if (condition === "good") {
      run(`update equipments set available_qty = available_qty + ?1 where id=?2`, [it.qty, it.equipment_id]);
    } else if (condition === "lost") {
      run(`update equipments set total_qty = total_qty - ?1 where id=?2`, [it.qty, it.equipment_id]);
    } // hỏng: không trả về kho, chờ sửa/thanh lý
    for (const p of calcPenalties({ dueAt: new Date(it.due_at), returnedAt: now, condition, unitPrice: it.unit_price, qty: it.qty })) {
      run(`insert into penalties (borrow_item_id, user_id, reason, amount, created_at) values (?1,?2,?3,?4,?5)`,
        [id, it.user_id, p.reason, p.amount, now.toISOString()]);
    }
  });
  revalidatePath("/handover"); revalidatePath("/catalog"); revalidatePath("/penalties"); revalidatePath("/");
  back("/handover");
}

/* ---------- Xác nhận thanh toán phí phạt ---------- */
export async function confirmPenaltyPaid(f: FormData) {
  run(`update penalties set status='paid', paid_at=?2 where id=?1 and status='unpaid'`, [num(f, "id"), nowIso()]);
  revalidatePath("/penalties"); revalidatePath("/");
  back("/penalties");
}

/* ---------- Danh mục phòng / thiết bị ---------- */
export async function addLab(f: FormData) {
  run(`insert into labs (name, location, capacity) values (?1,?2,?3)`, [str(f, "name"), str(f, "location"), num(f, "capacity") || 1]);
  revalidatePath("/catalog"); back("/catalog");
}
export async function toggleLabStatus(f: FormData) {
  run(`update labs set status = case when status='active' then 'maintenance' else 'active' end where id=?1`, [num(f, "id")]);
  revalidatePath("/catalog"); revalidatePath("/"); back("/catalog");
}
export async function addEquipment(f: FormData) {
  const qty = Math.max(0, num(f, "qty"));
  run(`insert into equipments (name, category, unit_price, total_qty, available_qty) values (?1,?2,?3,?4,?4)`,
    [str(f, "name"), str(f, "category"), Math.max(0, num(f, "price")), qty]);
  revalidatePath("/catalog"); back("/catalog");
}
export async function adjustEquipmentStock(f: FormData) {
  const delta = num(f, "delta");
  let ok = false;
  try {
    ok = run(`update equipments set total_qty = total_qty + ?2, available_qty = available_qty + ?2
              where id=?1 and available_qty + ?2 >= 0`, [num(f, "id"), delta]).changes > 0;
  } catch { ok = false; }
  revalidatePath("/catalog");
  back("/catalog", ok ? undefined : "stock");
}
