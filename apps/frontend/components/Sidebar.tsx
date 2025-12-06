"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tenders", label: "Tenders" },
  { href: "/buyers", label: "Buyers" },
  { href: "/uploads", label: "Uploads" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Alerts" }
];

export const Sidebar = () => {
  const pathname = usePathname();
  return (
    <aside className="w-60 bg-white border-r border-gray-200 min-h-screen p-4">
      <div className="font-semibold text-lg mb-6">GeM Intelligence</div>
      <nav className="space-y-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              "block rounded px-3 py-2 text-sm hover:bg-blue-50 hover:text-blue-600",
              pathname.startsWith(link.href) ? "bg-blue-100 text-blue-700" : "text-gray-700"
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
};

