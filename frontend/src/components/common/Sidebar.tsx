import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/authStore';

interface SidebarProps {
  onCloseMobile: () => void;
}

export function Sidebar({ onCloseMobile }: SidebarProps) {
  const { user, logout } = useAuthStore();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-sm whitespace-nowrap transition-colors ${
      isActive
        ? 'font-semibold text-[#183B3A] bg-[#F5F0E6]'
        : 'text-[#343A38]/85 hover:text-[#183B3A] hover:bg-[#F5F0E6]/60'
    }`;

  return (
    <aside
      aria-label="Sidebar navigation"
      className="w-60 h-full border-r border-[#183B3A]/10 bg-white px-3 py-6 flex flex-col justify-between"
    >
      {/* Main Navigation Links */}
      <nav className="space-y-1">
        <NavLink to="/" end className={linkClass} onClick={onCloseMobile}>
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" />
          </svg>
          <span>Home</span>
        </NavLink>

        <NavLink to="/store" className={linkClass} onClick={onCloseMobile}>
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span>Store</span>
        </NavLink>

        <NavLink to="/awareness" className={linkClass} onClick={onCloseMobile}>
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2" />
          </svg>
          <span>Awareness Hub</span>
        </NavLink>

        {user?.is_admin && (
          <NavLink to="/admin" className={linkClass} onClick={onCloseMobile}>
            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span>Admin</span>
          </NavLink>
        )}
      </nav>

      {/* Bottom Profile Section */}
      <div className="border-t border-[#183B3A]/10 pt-4 space-y-1">
        <NavLink to="/account" className={linkClass} onClick={onCloseMobile}>
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span>Profile</span>
        </NavLink>

        {user && (
          <button
            type="button"
            onClick={() => {
              logout();
              onCloseMobile();
            }}
            className="sm:hidden w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-sm font-medium text-[#D77D61] hover:bg-[#D77D61]/10 cursor-pointer"
          >
            <span>Log out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
