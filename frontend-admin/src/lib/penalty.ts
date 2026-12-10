// Hàm thuần (không đụng DB) để Thành viên 3 có thể viết unit test.
export const OVERDUE_FEE_PER_DAY = 5000; // VND / ngày / thiết bị
export const DAMAGED_RATE = 0.5;         // hỏng: 50% giá trị
export const LOST_RATE = 1;              // mất: 100% giá trị

export type Condition = "good" | "damaged" | "lost";
export type PenaltyLine = { reason: "overdue" | "damaged" | "lost"; amount: number };

export function calcPenalties(p: {
  dueAt: Date; returnedAt: Date; condition: Condition; unitPrice: number; qty: number;
}): PenaltyLine[] {
  const lines: PenaltyLine[] = [];
  const lateMs = p.returnedAt.getTime() - p.dueAt.getTime();
  const lateDays = lateMs > 0 ? Math.ceil(lateMs / 86_400_000) : 0;
  if (lateDays > 0) lines.push({ reason: "overdue", amount: lateDays * OVERDUE_FEE_PER_DAY * p.qty });
  if (p.condition === "damaged") lines.push({ reason: "damaged", amount: Math.round(p.unitPrice * p.qty * DAMAGED_RATE) });
  if (p.condition === "lost") lines.push({ reason: "lost", amount: Math.round(p.unitPrice * p.qty * LOST_RATE) });
  return lines.filter((l) => l.amount > 0);
}
