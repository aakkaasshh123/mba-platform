import Link from "next/link";

// items: [{ label: "Browse", href: "/browse" }, { label: "NMIMS Mumbai" }, ...]
// The last item has no href — it's the current page.
export default function Breadcrumbs({ items }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="font-mono text-xs text-ink/50 flex flex-wrap items-center gap-2 mb-6"
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-2">
          {item.href ? (
            <Link href={item.href} className="hover:text-maroon">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink">{item.label}</span>
          )}
          {i < items.length - 1 && <span className="text-gold">/</span>}
        </span>
      ))}
    </nav>
  );
}
