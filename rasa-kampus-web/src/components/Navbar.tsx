import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

interface NavItem {
  label: string;
  /** Tautan anchor di halaman Beranda */
  href?: string;
  /** Rute halaman tersendiri */
  to?: string;
}

const links: NavItem[] = [
  { label: "Beranda", href: "/#beranda" },
  { label: "Menu Rekomendasi", href: "/#menu" },
  { label: "Eksplorasi Tempat", to: "/eksplorasi" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full" style={{ background: '#3b82f6' }}>
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-[18px]"
            style={{ background: '#0061fe' }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12h18a9 9 0 0 1-18 0Z" />
              <path d="M8 8c0-1.5 1-1.5 1-3" />
              <path d="M12 8c0-1.5 1-1.5 1-3" />
              <path d="M16 8c0-1.5 1-1.5 1-3" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Rasa Kampus
            </span>
            <span className="text-xs text-blue-100 hidden sm:block">Fakultas Teknik Unhas Gowa</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {links.map((link) =>
            link.to ? (
              <NavLink
                key={link.label}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-full px-5 py-2 text-sm font-semibold text-white hover:bg-white/20 transition-colors ${isActive ? "bg-white/20" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="rounded-full px-5 py-2 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                {link.label}
              </a>
            ),
          )}
        </nav>

        {/* Hamburger Mobile */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white hover:bg-white/20 md:hidden"
          aria-expanded={open}
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 18L18 6M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-blue-400 px-6 py-4 md:hidden" style={{ background: '#3b82f6' }}>
          <nav className="flex flex-col gap-2">
            {links.map((link) =>
              link.to ? (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-semibold text-white hover:bg-white/20 ${isActive ? "bg-white/20" : ""}`
                  }
                >
                  {link.label}
                </NavLink>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-semibold text-white hover:bg-white/20"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
