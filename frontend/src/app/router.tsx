import { ReactNode, Suspense, lazy } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LoadingState } from '../components/common/StatusStates';
import { useAuthStore } from '../features/auth/authStore';

// Lazy-load route pages to keep initial mobile download small
const HomePage = lazy(() =>
  import('../features/home/pages/HomePage').then((m) => ({ default: m.HomePage })),
);
const StorePage = lazy(() =>
  import('../features/catalog/pages/StorePage').then((m) => ({ default: m.StorePage })),
);
const EbookDetailPage = lazy(() =>
  import('../features/catalog/pages/EbookDetailPage').then((m) => ({
    default: m.EbookDetailPage,
  })),
);
const MembershipPage = lazy(() =>
  import('../features/membership/pages/MembershipPage').then((m) => ({
    default: m.MembershipPage,
  })),
);
const AwarenessHubPage = lazy(() =>
  import('../features/awareness/pages/AwarenessHubPage').then((m) => ({
    default: m.AwarenessHubPage,
  })),
);
const ArticleDetailPage = lazy(() =>
  import('../features/awareness/pages/ArticleDetailPage').then((m) => ({
    default: m.ArticleDetailPage,
  })),
);
const ResourcesPage = lazy(() =>
  import('../features/resources/pages/ResourcesPage').then((m) => ({
    default: m.ResourcesPage,
  })),
);
const CartPage = lazy(() =>
  import('../features/cart/pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const CheckoutDemoPage = lazy(() =>
  import('../features/checkout/pages/CheckoutDemoPage').then((m) => ({
    default: m.CheckoutDemoPage,
  })),
);
const CheckoutSuccessPage = lazy(() =>
  import('../features/checkout/pages/CheckoutSuccessPage').then((m) => ({
    default: m.CheckoutSuccessPage,
  })),
);
const CheckoutCancelledPage = lazy(() =>
  import('../features/checkout/pages/CheckoutCancelledPage').then((m) => ({
    default: m.CheckoutCancelledPage,
  })),
);
const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const AccountPage = lazy(() =>
  import('../features/account/pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const MemberAreaPage = lazy(() =>
  import('../features/member-area/pages/MemberAreaPage').then((m) => ({
    default: m.MemberAreaPage,
  })),
);
const AdminPage = lazy(() =>
  import('../features/admin/pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, token, isCheckingAuth } = useAuthStore();
  const location = useLocation();

  if (isCheckingAuth) {
    return <LoadingState message="Checking session…" />;
  }
  if (!token || !user) {
    const target = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?redirect=${encodeURIComponent(target)}`} replace />;
  }
  return <>{children}</>;
}

function NotFoundFallback() {
  const { user, token, isCheckingAuth } = useAuthStore();
  if (isCheckingAuth) {
    return <LoadingState message="Checking session…" />;
  }
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }
  return (
    <div className="max-w-lg mx-auto rounded-2xl border border-[#153534]/12 bg-white p-8 text-center space-y-4 shadow-xs">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#B54E33]">404</p>
      <h1 className="font-serif text-3xl text-[#153534]">Page not found</h1>
      <p className="text-sm text-[#4E5653]">
        The page you are looking for does not exist or may have moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          to="/store"
          className="rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90"
        >
          Browse E-Books
        </Link>
        <Link
          to="/"
          className="rounded-full border border-[#153534]/25 px-5 py-2.5 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8]"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingState message="Loading page…" />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/store"
          element={
            <ProtectedRoute>
              <StorePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/store/:slug"
          element={
            <ProtectedRoute>
              <EbookDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/membership"
          element={
            <ProtectedRoute>
              <MembershipPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/awareness"
          element={
            <ProtectedRoute>
              <AwarenessHubPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/awareness/:slug"
          element={
            <ProtectedRoute>
              <ArticleDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/resources"
          element={
            <ProtectedRoute>
              <ResourcesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout/demo"
          element={
            <ProtectedRoute>
              <CheckoutDemoPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout/success"
          element={
            <ProtectedRoute>
              <CheckoutSuccessPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/checkout/cancelled"
          element={
            <ProtectedRoute>
              <CheckoutCancelledPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/member-area"
          element={
            <ProtectedRoute>
              <MemberAreaPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundFallback />} />
      </Routes>
    </Suspense>
  );
}
