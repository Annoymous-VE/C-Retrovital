import { RefObject } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/authStore';
import { useCartStore } from '../../features/cart/cartStore';

interface SidebarProps {
  onCloseMobile: () => void;
  closeButtonRef?: RefObject<HTMLButtonElement>;
}

export function Sidebar({ onCloseMobile, closeButtonRef }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
      isActive
        ? 'font-semibold text-[#153534] bg-[#F7F9F8]'
        : 'text-[#222927] hover:text-[#153534] hover:bg-[#F7F9F8]/80'
    }`;

  return (
    <aside
      aria-label="Mobile navigation"
      className="w-72 h-full border-r border-[#153534]/10 bg-white px-4 py-5 flex flex-col justify-between overscroll-contain overflow-y-auto"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#153534]/10">
          <span className="font-serif text-xl text-[#153534]" translate="no">
            Retrovital
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-full p-2 text-[#222927] hover:bg-[#F7F9F8] cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Main Navigation Links */}
        <nav className="space-y-1">
          <NavLink to="/" end className={linkClass} onClick={onCloseMobile}>
            <span>Home</span>
          </NavLink>
          <NavLink to="/store" className={linkClass} onClick={onCloseMobile}>
            <span>Store (£1.99 E-Books)</span>
          </NavLink>
          <NavLink to="/membership" className={linkClass} onClick={onCloseMobile}>
            <span>Membership (£4.99/mo)</span>
          </NavLink>
          <NavLink to="/awareness" className={linkClass} onClick={onCloseMobile}>
            <span>Awareness Hub</span>
          </NavLink>
          <NavLink to="/resources" className={linkClass} onClick={onCloseMobile}>
            <span>Free Resources</span>
          </NavLink>
          <Link
            to="/resources#crisis"
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors text-[#B54E33] font-semibold hover:bg-[#F7F9F8]/80"
            onClick={onCloseMobile}
          >
            <span>24/7 UK Crisis Support</span>
          </Link>
          <NavLink to="/cart" className={linkClass} onClick={onCloseMobile}>
            <span>Basket ({cartCount})</span>
          </NavLink>
          {user?.is_admin && (
            <NavLink to="/admin" className={linkClass} onClick={onCloseMobile}>
              <span>Admin</span>
            </NavLink>
          )}
        </nav>
      </div>

      {/* Bottom Controls: Profile */}
      <div className="border-t border-[#153534]/10 pt-4 space-y-2">
        <NavLink to="/account" className={linkClass} onClick={onCloseMobile}>
          <span>My Account</span>
        </NavLink>

        {user && (
          <button
            type="button"
            onClick={() => {
              logout();
              onCloseMobile();
            }}
            className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-[#B54E33] hover:bg-[#B54E33]/10 cursor-pointer"
          >
            Log out
          </button>
        )}
      </div>
    </aside>
  );
}
