import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoadingState } from '../components/common/StatusStates';

// Lazy-load route pages to keep initial mobile download small
const LandingPage = lazy(() =>
  import('../features/home/pages/LandingPage').then((m) => ({ default: m.LandingPage })),
);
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

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingState message="Loading page…" />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/store" element={<StorePage />} />
        <Route path="/store/:slug" element={<EbookDetailPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/awareness" element={<AwarenessHubPage />} />
        <Route path="/awareness/:slug" element={<ArticleDetailPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout/demo" element={<CheckoutDemoPage />} />
        <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
        <Route path="/checkout/cancelled" element={<CheckoutCancelledPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/member-area" element={<MemberAreaPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Suspense>
  );
}
