"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Mic,
  MessageCircleQuestion,
  Building2,
  BookOpen,
  Zap,
  Users,
  User,
  Sparkles,
  Crown,
  Library,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/emergency-prep", label: "Emergency Prep", icon: Zap },
  { href: "/companies", label: "Companies", icon: Building2 },
  { href: "/domains", label: "Domains", icon: BookOpen },
  { href: "/bschool-library", label: "B-School Library", icon: Library },
  { href: "/chat", label: "Placement AI Chat", icon: MessageSquare },
  { href: "/mock-interview", label: "Mock Interview", icon: Mic },
  { href: "/hr-coach", label: "HR Coach", icon: MessageCircleQuestion },
  { href: "/mentors", label: "Mentors", icon: Users },
  { href: "/profile", label: "Profile", icon: User },
];

export default function AISidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-72 shrink-0 bg-ink text-paper md:min-h-[calc(100vh-4rem)] md:sticky md:top-16 flex md:flex-col">
      <div className="px-5 pt-6 pb-4 flex items-center gap-2 border-b border-paper/10 hidden md:flex">
        <Sparkles size={19} className="text-gold" strokeWidth={2} />
        <span className="font-display text-xl">Placement AI</span>
      </div>

      <nav className="px-3 py-4 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-base font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? "bg-gold/15 text-gold border-l-2 border-gold md:border-l-2"
                  : "text-paper/65 hover:text-paper hover:bg-paper/5 border-l-2 border-transparent"
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.25 : 1.75} />
              {item.label}
            </Link>
          );
        })}
        <Link
          href="/premium"
          className="md:hidden flex items-center gap-2 px-3 py-2.5 rounded-sm text-base font-semibold whitespace-nowrap shrink-0 bg-gold/10 text-gold-light"
        >
          <Crown size={20} strokeWidth={2} />
          Premium
        </Link>
      </nav>

      {/* Premium sits at the bottom, deliberately separated -- a natural
          "upgrade" moment after browsing everything else, not competing
          with core navigation at the top. */}
      <div className="px-3 pb-4 pt-2 border-t border-paper/10 hidden md:block">
        <Link
          href="/premium"
          className={`flex items-center gap-3 px-3 py-3 rounded-sm text-base font-semibold transition-colors ${
            pathname === "/premium"
              ? "bg-gold/15 text-gold"
              : "bg-gold/10 text-gold-light hover:bg-gold/15 hover:text-gold"
          }`}
        >
          <Crown size={20} strokeWidth={2} />
          Premium
        </Link>
        <p className="text-xs text-paper/40 mt-3 px-1">
          Your AI-powered MBA placement toolkit
        </p>
      </div>
    </aside>
  );
}
