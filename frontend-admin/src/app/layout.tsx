import type { Metadata } from "next";
import Nav from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = { title: "Quản trị Lab & Thiết bị" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <aside className="side">
          <div className="brand">
            <strong>Lab Desk</strong>
            <span>Cán bộ quản lý</span>
          </div>
          <Nav />
        </aside>
        <main className="main">{children}</main>
      </body>
    </html>
  );
}
