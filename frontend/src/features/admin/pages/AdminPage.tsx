import { useEffect, useState } from 'react';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useAuthStore } from '../../auth/authStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';

interface Order {
  id: number;
  status: string;
  total_pence: number;
  customer_name: string;
  customer_email: string;
  segment: string;
  marketing_consent: boolean;
  utm_source: string | null;
  affiliate_code: string | null;
}

interface EbookItem {
  id: number;
  title: string;
  topic: string;
  price_pence: number;
  is_early_access: boolean;
}

interface ArticleItem {
  id: number;
  title: string;
  category: { name: string };
}

export function AdminPage() {
  const { user, token } = useAuthStore();
  const [tab, setTab] = useState<'orders' | 'ebooks' | 'articles'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ebooks, setEbooks] = useState<EbookItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !user?.is_admin) {
      setLoading(false);
      return;
    }
    Promise.all([
      apiFetch<Order[]>('/admin/orders', {}, token),
      apiFetch<EbookItem[]>('/ebooks'),
      apiFetch<ArticleItem[]>('/articles'),
    ])
      .then(([ordersData, ebooksData, articlesData]) => {
        setOrders(ordersData);
        setEbooks(ebooksData);
        setArticles(articlesData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, user]);

  if (!user?.is_admin) {
    return <ErrorState message="Admin access required." />;
  }
  if (loading) return <LoadingState message="Loading admin dashboard…" />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">CMS &amp; Orders</p>
        <h1 className="font-serif text-3xl text-[#183B3A]">Admin Demo View</h1>
        <p className="text-sm text-[#343A38]/80">
          Inspect orders, payment status, consent, attribution, and published catalogue items.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {(['orders', 'ebooks', 'articles'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize cursor-pointer ${
              tab === t
                ? 'bg-[#183B3A] text-white'
                : 'bg-white border border-[#183B3A]/20 text-[#343A38]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="overflow-x-auto rounded-2xl border border-[#183B3A]/10 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F0E6] text-[#183B3A]">
              <tr>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Segment</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Consent</th>
                <th className="p-3.5">UTM / Affiliate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-semibold text-[#183B3A] tabular-nums">#{o.id}</td>
                  <td className="p-3.5">
                    <div className="font-medium">{o.customer_name}</div>
                    <div className="text-xs text-[#343A38]/65">{o.customer_email}</div>
                  </td>
                  <td className="p-3.5 capitalize">{o.segment}</td>
                  <td className="p-3.5 font-semibold tabular-nums">{formatGbp(o.total_pence)}</td>
                  <td className="p-3.5 uppercase text-xs font-semibold text-[#183B3A]">{o.status}</td>
                  <td className="p-3.5">{o.marketing_consent ? 'Opted in' : 'No'}</td>
                  <td className="p-3.5 text-xs text-[#343A38]/75">
                    {o.utm_source || '-'} / {o.affiliate_code || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'ebooks' && (
        <div className="overflow-x-auto rounded-2xl border border-[#183B3A]/10 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F0E6] text-[#183B3A]">
              <tr>
                <th className="p-3.5">Title</th>
                <th className="p-3.5">Topic</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Early Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ebooks.map((e) => (
                <tr key={e.id}>
                  <td className="p-3.5 font-medium text-[#183B3A]">{e.title}</td>
                  <td className="p-3.5">{e.topic}</td>
                  <td className="p-3.5 tabular-nums">{formatGbp(e.price_pence)}</td>
                  <td className="p-3.5">{e.is_early_access ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'articles' && (
        <div className="overflow-x-auto rounded-2xl border border-[#183B3A]/10 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F5F0E6] text-[#183B3A]">
              <tr>
                <th className="p-3.5">Title</th>
                <th className="p-3.5">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {articles.map((a) => (
                <tr key={a.id}>
                  <td className="p-3.5 font-medium text-[#183B3A]">{a.title}</td>
                  <td className="p-3.5">{a.category.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
