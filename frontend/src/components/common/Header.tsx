import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/authStore';
import { useCartStore } from '../../features/cart/cartStore';

interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ sidebarOpen, onToggleSidebar }: HeaderProps) {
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
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/store?q=${encodeURIComponent(q)}` : '/store');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#183B3A]/10 bg-white/95 backdrop-blur-sm">
      <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Hamburger + Brand + Pill Search */}
        <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
            aria-expanded={sidebarOpen}
            className="rounded-full p-2 text-[#343A38] hover:bg-[#F5F0E6] transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <Link
            to="/"
            translate="no"
            className="font-serif text-2xl tracking-tight text-[#183B3A] shrink-0"
          >
            Retrovital
          </Link>

          <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-xs ml-2" role="search">
            <label htmlFor="header-search" className="sr-only">
              Search e-books and articles
            </label>
            <div className="flex w-full items-center gap-2 rounded-full bg-[#F5F0E6]/80 px-3.5 py-1.5 border border-transparent focus-within:border-[#183B3A]/20 focus-within:bg-white transition-colors">
              <svg
                className="w-4 h-4 text-[#343A38]/60 shrink-0"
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
                placeholder="Search"
                className="w-full bg-transparent text-sm text-[#343A38] placeholder:text-[#343A38]/55 focus:outline-none"
              />
            </div>
          </form>
        </div>

        {/* Right: Account Symbol Dropdown + Basket */}
        <div className="flex items-center gap-3 text-sm shrink-0">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#183B3A]/20 bg-[#F5F0E6] text-[#183B3A] hover:bg-[#183B3A] hover:text-white transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-[#183B3A]/15 bg-white py-1.5 shadow-lg z-40"
                >
                  <div className="px-4 py-2 border-b border-stone-100">
                    <p className="text-xs font-semibold text-[#183B3A] truncate">
                      {user.full_name || 'Retrovital Member'}
                    </p>
                    <p className="text-[11px] text-[#343A38]/65 truncate">{user.email}</p>
                  </div>

                  <Link
                    to="/account"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-[#343A38] hover:bg-[#F5F0E6] hover:text-[#183B3A]"
                  >
                    Go to Profile
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                      navigate('/');
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-medium text-[#D77D61] hover:bg-[#D77D61]/10 cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              aria-label="Log in to your account"
              className="flex items-center gap-1.5 rounded-full border border-[#183B3A]/20 px-3.5 py-1.5 text-sm font-medium text-[#183B3A] hover:bg-[#F5F0E6] transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Log in</span>
            </Link>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open basket with ${cartCount} items`}
            className="flex items-center gap-1.5 rounded-full bg-[#183B3A] px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-[#183B3A]/90 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
