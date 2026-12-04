import { ReactNode, useEffect, useRef, useState } from 'react';
import { Header } from '../common/Header';
import { Footer } from '../common/Footer';
import { CartDrawer } from '../common/CartDrawer';
import { Sidebar } from '../common/Sidebar';
import { useCartStore } from '../../features/cart/cartStore';

export function Layout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isCartDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarCloseRef = useRef<HTMLButtonElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);

  const anyOverlayOpen = sidebarOpen || isCartDrawerOpen;

  // Lock background scroll and apply inert attribute while a drawer is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    if (anyOverlayOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    if (backgroundRef.current) {
      if (anyOverlayOpen) {
        backgroundRef.current.setAttribute('inert', '');
      } else {
        backgroundRef.current.removeAttribute('inert');
      }
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [anyOverlayOpen]);

  // Move focus into mobile sidebar on open and restore to trigger on close
  useEffect(() => {
    if (sidebarOpen) {
      sidebarCloseRef.current?.focus();
    }
  }, [sidebarOpen]);

  const closeSidebar = () => {
    setSidebarOpen(false);
    requestAnimationFrame(() => menuButtonRef.current?.focus());
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        closeSidebar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#153534] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div ref={backgroundRef} className="min-h-screen flex flex-col">
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          menuButtonRef={menuButtonRef}
        />

        <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-8 py-8">
          {children}
        </main>
        <Footer />
      </div>

      <CartDrawer />

      {/* Mobile Navigation Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={closeSidebar}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full bg-white shadow-xl">
            <Sidebar onCloseMobile={closeSidebar} closeButtonRef={sidebarCloseRef} />
          </div>
        </div>
      )}
    </div>
  );
}
