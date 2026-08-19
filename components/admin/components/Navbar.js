"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "./AuthProvider";
import {
  Library,
  Briefcase,
  Sparkles,
  UploadCloud,
  ShieldCheck,
  Settings2,
  Menu,
  X,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/browse", label: "Browse resources", icon: Library },
  { href: "/placements", label: "Placement ledger", icon: Briefcase },
];

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const isModerator = profile?.role === "admin" || profile?.role === "moderator";

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper border-b border-gold/30">
      <div className="max-w-[1400px] mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <span className="w-8 h-8 rounded-sm bg-gold text-ink flex items-center justify-center font-display font-bold text-lg">
            C
          </span>
          <span className="font-display text-xl tracking-tight">
            The Cohort
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-paper/85 hover:text-gold hover:bg-paper/5 transition-colors"
            >
              <l.icon size={15} strokeWidth={1.75} />
              {l.label}
            </Link>
          ))}

          {user && (
            <Link
              href="/dashboard"
              className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-gold hover:bg-gold/10 transition-colors font-semibold"
            >
              <Sparkles size={15} strokeWidth={2} />
              Placement AI
            </Link>
          )}

          {user && (
            <Link
              href="/upload"
              className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-paper/85 hover:text-gold hover:bg-paper/5 transition-colors"
            >
              <UploadCloud size={15} strokeWidth={1.75} />
              Upload
            </Link>
          )}

          {isModerator && (
            <>
              <span className="w-px h-5 bg-paper/15 mx-1" />
              <Link
                href="/admin"
                className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-paper/60 hover:text-gold hover:bg-paper/5 transition-colors"
              >
                <ShieldCheck size={15} strokeWidth={1.75} />
                Review
              </Link>
              <Link
                href="/admin/catalog"
                className="flex items-center gap-1.5 px-3 py-2 rounded-sm text-paper/60 hover:text-gold hover:bg-paper/5 transition-colors"
              >
                <Settings2 size={15} strokeWidth={1.75} />
                Catalog
              </Link>
            </>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                href="/profile"
                className="text-xs text-paper/60 font-mono hover:text-gold transition-colors"
              >
                {profile?.full_name || user.email}
              </Link>
              <button
                onClick={signOut}
                className="text-sm px-3 py-1.5 rounded-sm border border-paper/30 hover:border-gold hover:text-gold transition-colors"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm px-3 py-1.5 hover:text-gold transition-colors">
                Log in
              </Link>
              <Link
                href="/signup"
                className="btn-gold text-sm px-4 py-1.5 rounded-sm text-ink font-semibold transition-colors"
              >
                Join free
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-paper"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-ink-light border-t border-paper/10 px-5 py-4 flex flex-col gap-1 text-sm">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 py-2"
            >
              <l.icon size={16} strokeWidth={1.75} />
              {l.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 py-2 text-gold font-semibold"
            >
              <Sparkles size={16} strokeWidth={2} />
              Placement AI
            </Link>
          )}
          {user && (
            <Link href="/upload" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              <UploadCloud size={16} strokeWidth={1.75} />
              Upload
            </Link>
          )}
          {user && (
            <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              Profile
            </Link>
          )}
          {isModerator && (
            <>
              <Link href="/admin" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
                <ShieldCheck size={16} strokeWidth={1.75} />
                Review queue
              </Link>
              <Link href="/admin/catalog" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
                <Settings2 size={16} strokeWidth={1.75} />
                Manage catalog
              </Link>
            </>
          )}
          <div className="pt-3 mt-2 border-t border-paper/10">
            {user ? (
              <button onClick={signOut} className="text-gold">
                Sign out
              </button>
            ) : (
              <div className="flex gap-4">
                <Link href="/login" onClick={() => setOpen(false)}>
                  Log in
                </Link>
                <Link href="/signup" className="text-gold font-semibold" onClick={() => setOpen(false)}>
                  Join free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
