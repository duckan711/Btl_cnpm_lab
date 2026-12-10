const LABELS: Record<string, string> = {
  pending: "Chờ duyệt", approved: "Đã duyệt", rejected: "Từ chối", cancelled: "Đã huỷ",
  requested: "Chờ bàn giao", borrowed: "Đang mượn", returned: "Đã trả",
  unpaid: "Chưa thanh toán", paid: "Đã thanh toán",
  active: "Hoạt động", maintenance: "Bảo trì", overdue: "Quá hạn",
};
const TONE: Record<string, string> = {
  pending: "warn", requested: "warn", unpaid: "warn", maintenance: "warn",
  approved: "ok", paid: "ok", active: "ok", returned: "muted", cancelled: "muted",
  rejected: "bad", overdue: "bad",
};
export function Badge({ status }: { status: string }) {
  return <span className={`badge ${TONE[status] ?? "muted"}`}>{LABELS[status] ?? status}</span>;
}

const ERRORS: Record<string, string> = {
  conflict: "Không duyệt được: phòng đã có lịch đã duyệt trùng khung giờ này.",
  maintenance: "Không duyệt được: phòng đang bảo trì.",
  stock: "Không đủ số lượng tồn kho để thực hiện thao tác này.",
  notfound: "Phiếu không còn ở trạng thái phù hợp. Hãy tải lại trang.",
};
export function ErrorBanner({ code }: { code?: string }) {
  if (!code) return null;
  return <p role="alert" className="banner">{ERRORS[code] ?? "Có lỗi xảy ra."}</p>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="empty">{children}</p>;
}
