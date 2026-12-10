"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Tổng quan" },
  { href: "/bookings", label: "Duyệt đặt lịch" },
  { href: "/handover", label: "Bàn giao & thu hồi" },
  { href: "/penalties", label: "Phí phạt" },
  { href: "/catalog", label: "Phòng & thiết bị" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Điều hướng chính">
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
