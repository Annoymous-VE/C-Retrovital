import { FormEvent, RefObject, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/authStore';
import { useCartStore } from '../../features/cart/cartStore';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  menuButtonRef?: RefObject<HTMLButtonElement>;
}

export function Header({ sidebarOpen, onToggleSidebar, menuButtonRef }: HeaderProps) {
  const { user, logout } = useAuthStore();
  const { items, openDrawer } = useCartStore();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/store?q=${encodeURIComponent(q)}` : '/store');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-[#153534]/10 text-[#153534] font-semibold'
        : 'text-[#222927] hover:bg-[#F7F9F8] hover:text-[#153534]'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#153534]/10 glass-surface-light">
      {/* Thin UK Crisis Support Utility Strip */}
      <div className="bg-[#153534] text-[#FAF7F1] px-4 sm:px-6 py-1.5 text-xs">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
          <p className="text-[#FAF7F1]/90">
            UK Social-Impact Publishing · Un-gated resources &amp; £1.99 digital guides
          </p>
          {user ? (
            <Link
              to="/resources#crisis"
              className="font-semibold text-[#D6B979] underline hover:text-white transition-colors"
            >
              Need urgent support? Free 24/7 UK helplines →
            </Link>
          ) : (
            <a
              href="tel:116123"
              className="font-semibold text-[#D6B979] underline hover:text-white transition-colors"
            >
              Need urgent support? Call Samaritans 116 123 (24/7)
            </a>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left: Mobile Hamburger (logged-in only) + Brand + Desktop Nav (logged-in only) */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          {user && (
            <button
              ref={menuButtonRef}
              type="button"
              onClick={onToggleSidebar}
              aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={sidebarOpen}
              className="md:hidden rounded-full p-2 text-[#222927] hover:bg-[#F7F9F8] transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          <Link
            to="/"
            translate="no"
            className="font-serif text-2xl tracking-tight text-[#153534] shrink-0"
          >
            Retrovital
          </Link>

          {user && (
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 ml-2">
              <NavLink to="/store" className={navLinkClass}>
                Store
              </NavLink>
              <NavLink to="/membership" className={navLinkClass}>
                Membership
              </NavLink>
              <NavLink to="/awareness" className={navLinkClass}>
                Awareness Hub
              </NavLink>
              <NavLink to="/resources" className={navLinkClass}>
                Free Resources
              </NavLink>
              {user.is_admin && (
                <NavLink to="/admin" className={navLinkClass}>
                  Admin
                </NavLink>
              )}
            </nav>
          )}
        </div>

        {/* Right: Search (logged-in lg+), Account & Basket (logged-in only) */}
        <div className="flex items-center gap-2 sm:gap-2.5 text-sm shrink-0">
          {user && (
            <form onSubmit={handleSearch} className="hidden lg:flex w-44" role="search">
              <label htmlFor="header-search" className="sr-only">
                Search e-books
              </label>
              <div className="flex w-full items-center gap-2 rounded-full bg-[#F7F9F8] px-3 py-1.5 border border-[#153534]/15 focus-within:border-[#153534] focus-within:bg-white transition-colors">
                <svg
                  className="w-3.5 h-3.5 text-[#4E5653] shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
                </svg>
                <input
                  id="header-search"
                  name="q"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search e-books…"
                  className="w-full bg-transparent text-xs text-[#222927] placeholder:text-[#4E5653] focus:outline-none"
                />
              </div>
            </form>
          )}

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#153534]/25 bg-[#F7F9F8] text-[#153534] hover:bg-[#153534] hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[#153534]/15 bg-white py-1.5 shadow-lg z-40"
                >
                  <div className="px-4 py-2 border-b border-stone-100">
                    <p className="text-xs font-semibold text-[#153534] truncate">
                      {user.full_name || 'Retrovital Member'}
                    </p>
                    <p className="text-[11px] text-[#4E5653] truncate">{user.email}</p>
                  </div>

                  <Link
                    to="/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#222927] hover:bg-[#F7F9F8] hover:text-[#153534]"
                  >
                    My Account
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-medium text-[#B54E33] hover:bg-[#B54E33]/10 cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login?redirect=/store"
                aria-label="Log in to your account"
                className="flex items-center gap-1.5 rounded-full border border-[#153534]/25 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[#153534] hover:bg-[#F7F9F8] transition-colors"
              >
                <span>Log in</span>
              </Link>
              <Link
                to="/login?mode=register&redirect=/store"
                className="rounded-full bg-[#B54E33] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#9D4129] transition-colors"
              >
                Create Account
              </Link>
            </div>
          )}

          {user && (
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open basket with ${cartCount} items`}
              className="flex items-center gap-1.5 rounded-full bg-[#153534] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#153534]/90 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="tabular-nums">{cartCount}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
