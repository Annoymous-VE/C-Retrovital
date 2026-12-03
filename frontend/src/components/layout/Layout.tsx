import { ReactNode, useEffect, useState } from 'react';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';
import { CartDrawer } from '../common/CartDrawer';
import { Sidebar } from '../common/Sidebar';

export function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#183B3A] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />
      <CartDrawer />

      {/* Smooth Slide-Over Sandwich Sidebar (never shifts or breaks overall layout) */}
      <div
        className={`fixed inset-x-0 bottom-0 top-14 z-40 flex transition-opacity duration-300 ease-in-out ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div
          className="fixed inset-x-0 bottom-0 top-14 bg-black/25"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
        <div
          className={`relative z-10 h-full bg-white shadow-xl transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Sidebar onCloseMobile={() => setSidebarOpen(false)} />
        </div>
      </div>

      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-8 py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}
