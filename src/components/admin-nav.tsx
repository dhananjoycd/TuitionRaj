import Link from "next/link";
import { adminSignOut } from "@/app/admin/actions";

export function AdminNav({
  active,
  reviewerEmail,
}: {
  active: "requests" | "verifications" | "payments" | "applications" | "audit-logs";
  reviewerEmail: string;
}) {
  const links: Array<{ key: typeof active; href: string; label: string }> = [
    { key: "requests", href: "/admin/requests", label: "অনুরোধ" },
    { key: "verifications", href: "/admin/verifications", label: "ভেরিফিকেশন" },
    { key: "payments", href: "/admin/payments", label: "পেমেন্ট" },
    { key: "applications", href: "/admin/applications", label: "আবেদন" },
    { key: "audit-logs", href: "/admin/audit-logs", label: "অডিট লগ" },
  ];

  return (
    <div className="admin-account" style={{ flexWrap: "wrap" }}>
      {links.map((item) => (
        <Link
          key={item.key}
          className={item.key === active ? "button button-primary" : "button button-secondary"}
          href={item.href}
        >
          {item.label}
        </Link>
      ))}
      <span style={{ fontSize: 13 }}>{reviewerEmail}</span>
      <form action={adminSignOut}>
        <button className="button button-secondary" type="submit">
          সাইন আউট
        </button>
      </form>
    </div>
  );
}
