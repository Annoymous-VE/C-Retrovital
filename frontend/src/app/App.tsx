import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { AppRouter } from './router';
import { useAuthStore } from '../features/auth/authStore';
import { captureAttributionFromUrl } from '../features/tracking/attribution';

function AppInitializer() {
  const location = useLocation();
  const fetchMe = useAuthStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    captureAttributionFromUrl(location.search);
  }, [location.search]);

  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <AppInitializer />
      <Layout>
        <AppRouter />
      </Layout>
    </BrowserRouter>
  );
}
