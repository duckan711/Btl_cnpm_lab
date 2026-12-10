const TZ = "Asia/Ho_Chi_Minh";
export const fmtDateTime = (d: Date | string | null) =>
  d ? new Date(d).toLocaleString("vi-VN", { timeZone: TZ, dateStyle: "short", timeStyle: "short" }) : "—";
export const fmtDate = (d: Date | string | null) =>
  d ? new Date(d).toLocaleDateString("vi-VN", { timeZone: TZ }) : "—";
export const vnd = (n: number) => n.toLocaleString("vi-VN") + " ₫";

export const REASON_LABEL: Record<string, string> = { overdue: "Trả muộn", damaged: "Hư hỏng", lost: "Mất thiết bị" };
