import Database from "better-sqlite3";

const g = globalThis as unknown as { sqlite?: Database.Database };
export const db: Database.Database =
  g.sqlite ?? (g.sqlite = new Database(process.env.DB_PATH ?? "./lab.db", { fileMustExist: true }));
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000"); // chờ nếu backend đang ghi cùng file

/** Đổi ?1, ?2... (cho phép dùng lại tham số) thành ? thường và sắp lại mảng giá trị. */
function bind(sql: string, params: unknown[]): [string, unknown[]] {
  const out: unknown[] = [];
  const text = sql.replace(/\?(\d+)/g, (_, n) => { out.push(params[Number(n) - 1]); return "?"; });
  return [text, out];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function query<T = any>(sql: string, params: unknown[] = []): T[] {
  const [text, p] = bind(sql, params);
  return db.prepare(text).all(...p) as T[];
}
export function run(sql: string, params: unknown[] = []) {
  const [text, p] = bind(sql, params);
  return db.prepare(text).run(...p);
}
/** Chạy nhiều câu lệnh trong một transaction (tự rollback nếu có lỗi). */
export function tx<T>(fn: () => T): T {
  return db.transaction(fn)();
}
export const nowIso = () => new Date().toISOString();
