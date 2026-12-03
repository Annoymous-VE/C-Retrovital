import { Route, Routes } from 'react-router-dom';
import { HomePage } from '../features/home/pages/HomePage';
import { StorePage } from '../features/catalog/pages/StorePage';
import { EbookDetailPage } from '../features/catalog/pages/EbookDetailPage';
import { MembershipPage } from '../features/membership/pages/MembershipPage';
import { AwarenessHubPage } from '../features/awareness/pages/AwarenessHubPage';
import { ArticleDetailPage } from '../features/awareness/pages/ArticleDetailPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { AccountPage } from '../features/account/pages/AccountPage';
import { MemberAreaPage } from '../features/member-area/pages/MemberAreaPage';
import { AdminPage } from '../features/admin/pages/AdminPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/store" element={<StorePage />} />
      <Route path="/store/:slug" element={<EbookDetailPage />} />
      <Route path="/membership" element={<MembershipPage />} />
      <Route path="/awareness" element={<AwarenessHubPage />} />
      <Route path="/awareness/:slug" element={<ArticleDetailPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/member-area" element={<MemberAreaPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
