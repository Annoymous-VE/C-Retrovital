import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch, getApiBaseUrl } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { computeCartTotals } from '../../../lib/cartTotals';
import { useAuthStore } from '../../auth/authStore';
import { useCartStore } from '../../cart/cartStore';
import { useSavedArticlesStore } from '../../awareness/savedArticlesStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';

interface OrderItem {
  id: number;
  item_type: string;
  ebook_id: number | null;
  title: string;
  unit_price_pence: number;
  quantity: number;
}

interface Order {
  id: number;
  status: string;
  total_pence: number;
  created_at: string;
  items: OrderItem[];
}

interface Subscription {
  status: string;
  plan?: { name: string; price_pence: number };
}

type ProfileTab = 'orders' | 'cart' | 'saved';

export function AccountPage() {
  const { user, token } = useAuthStore();
  const { items: cartItems, updateQuantity, removeItem } = useCartStore();
  const { saved, removeSaved } = useSavedArticlesStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as ProfileTab) || 'orders';
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [orders, setOrders] = useState<Order[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    Promise.all([
      apiFetch<Order[]>('/orders/me', {}, token),
      apiFetch<Subscription | null>('/membership/status', {}, token),
    ])
      .then(([ordersData, subData]) => {
        setOrders(ordersData);
        setSubscription(subData);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const setTab = (tab: ProfileTab) => {
    if (tab === 'orders') {
      setSearchParams({});
    } else {
      setSearchParams({ tab });
    }
  };

  if (!token) {
    return (
      <div className="max-w-md mx-auto rounded-2xl border border-[#153534]/12 bg-white p-8 text-center space-y-4">
        <h1 className="font-serif text-2xl text-[#153534]">My Account</h1>
        <p className="text-sm text-[#4E5653]">
          Please log in to view your purchases, membership status, basket, and saved articles.
        </p>
        <Link
          to="/login?redirect=/account"
          className="inline-block rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingState message="Loading account…" />;

  const totals = computeCartTotals(cartItems);

  const tabs = [
    { id: 'orders' as const, label: `Purchase History (${orders.length})` },
    { id: 'cart' as const, label: `Basket (${cartItems.reduce((s, i) => s + i.quantity, 0)})` },
    { id: 'saved' as const, label: `Saved Articles (${saved.length})` },
  ];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;
    else return;

    e.preventDefault();
    tabRefs.current[nextIndex]?.focus();
    setTab(tabs[nextIndex].id);
  };

  const downloadEbook = async (ebookId: number, title: string) => {
    setDownloadError(null);
    try {
      const resp = await fetch(`${getApiBaseUrl()}/ebooks/${ebookId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        throw new Error('Unable to download this e-book. Confirm payment or membership status.');
      }
      const disposition = resp.headers.get('content-disposition');
      const match = disposition?.match(/filename="?([^";\n]+)"?/i);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = match?.[1] || `${title.toLowerCase().replace(/\s+/g, '-')}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <section className="rounded-2xl border border-[#153534]/12 bg-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#153534] text-xl font-serif text-[#FAF7F1]">
            {(user?.full_name || user?.email || 'R').charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#153534]">
              {user?.full_name || 'Retrovital Member'}
            </h1>
            <p className="text-sm text-[#4E5653]">{user?.email}</p>
          </div>
        </div>

        {subscription?.status === 'active' ? (
          <div className="rounded-xl bg-[#153534] px-4 py-2.5 text-sm text-[#FAF7F1]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D6B979] block">
              Membership (£4.99/mo)
            </span>
            <span className="font-semibold uppercase">ACTIVE</span>
            <Link to="/member-area" className="ml-3 text-xs font-semibold text-[#D6B979] underline">
              Open Library →
            </Link>
          </div>
        ) : (
          <Link
            to="/membership"
            className="group rounded-xl border border-[#B54E33]/40 bg-[#F7F9F8] px-4 py-2.5 text-sm hover:bg-[#B54E33] hover:text-white transition-colors"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4E5653] group-hover:text-white/90 block">
              Membership (£4.99/mo)
            </span>
            <span className="font-semibold text-[#B54E33] group-hover:text-white uppercase">
              INACTIVE · Subscribe →
            </span>
          </Link>
        )}
      </section>

      {/* Accessible Profile Tabs */}
      <div
        className="flex flex-wrap gap-2 border-b border-[#153534]/12 pb-3"
        role="tablist"
        aria-label="Account sections"
      >
        {tabs.map((t, idx) => {
          const selected = activeTab === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="account-tabpanel"
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer transition-colors ${
                selected
                  ? 'bg-[#153534] text-white'
                  : 'bg-white border border-[#153534]/20 text-[#222927] hover:border-[#153534]/45'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {downloadError && <ErrorState message={downloadError} />}

      <div id="account-tabpanel" role="tabpanel">
        {activeTab === 'orders' && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#153534]">Purchase History</h2>
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-[#153534]/10 bg-white p-8 text-center text-sm text-[#4E5653]">
                You have not placed any orders yet.{' '}
                <Link to="/store" className="text-[#B54E33] font-semibold underline">
                  Browse £1.99 E-Books
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[#153534]/12 bg-white p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-stone-100 pb-3">
                      <span className="font-semibold text-[#153534] tabular-nums">Order #{order.id}</span>
                      <span className="rounded-full bg-[#E9EFEA] px-3 py-0.5 text-xs font-semibold uppercase text-[#153534]">
                        {order.status}
                      </span>
                      <span className="font-bold text-[#153534] tabular-nums">
                        {formatGbp(order.total_pence)}
                      </span>
                    </div>
                    <ul className="space-y-2 text-sm">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-4">
                          <span className="text-[#222927]">
                            {item.title} × {item.quantity}
                          </span>
                          {order.status === 'paid' && item.item_type === 'ebook' && item.ebook_id && (
                            <button
                              type="button"
                              onClick={() => downloadEbook(item.ebook_id!, item.title)}
                              className="rounded-full bg-[#153534] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#B54E33] cursor-pointer"
                            >
                              Download
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'cart' && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#153534]">Your Basket</h2>
            {cartItems.length === 0 ? (
              <div className="rounded-2xl border border-[#153534]/10 bg-white p-8 text-center text-sm text-[#4E5653]">
                Your basket is empty.{' '}
                <Link to="/store" className="text-[#B54E33] font-semibold underline">
                  Add e-books from the Store
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#153534]/12 bg-white p-6 space-y-4 shadow-xs">
                <div className="divide-y divide-stone-100">
                  {cartItems.map((item) => (
                    <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-[#153534]">{item.title}</p>
                        <p className="text-xs text-[#4E5653] tabular-nums">
                          {formatGbp(item.unit_price_pence)}{' '}
                          {item.item_type === 'membership' ? '/ month' : 'each'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {item.item_type === 'ebook' && (
                          <div className="flex items-center border border-[#153534]/20 rounded-full">
                            <button
                              type="button"
                              aria-label={`Decrease quantity of ${item.title}`}
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="px-2.5 py-1 text-xs cursor-pointer"
                            >
                              -
                            </button>
                            <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label={`Increase quantity of ${item.title}`}
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="px-2.5 py-1 text-xs cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        )}
                        <span className="font-semibold text-sm text-[#153534] tabular-nums">
                          {formatGbp(item.unit_price_pence * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-stone-100 pt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5 text-sm">
                    {totals.oneTimePence > 0 && (
                      <p className="text-[#4E5653]">
                        One-time e-books: <strong className="text-[#153534] tabular-nums">{formatGbp(totals.oneTimePence)}</strong>
                      </p>
                    )}
                    {totals.recurringMonthlyPence > 0 && (
                      <p className="text-[#4E5653]">
                        Recurring membership: <strong className="text-[#153534] tabular-nums">{formatGbp(totals.recurringMonthlyPence)}/mo</strong>
                      </p>
                    )}
                    <p className="text-base font-bold text-[#153534] tabular-nums">
                      Due today: {formatGbp(totals.dueTodayPence)}
                    </p>
                  </div>
                  <Link
                    to="/cart"
                    className="rounded-full bg-[#B54E33] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#9D4129]"
                  >
                    Proceed to Checkout →
                  </Link>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'saved' && (
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[#153534]">Saved Articles</h2>
            {saved.length === 0 ? (
              <div className="rounded-2xl border border-[#153534]/10 bg-white p-8 text-center text-sm text-[#4E5653]">
                You haven&apos;t bookmarked any articles yet.{' '}
                <Link to="/awareness" className="text-[#B54E33] font-semibold underline">
                  Explore the Awareness Hub
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#153534]/10 rounded-2xl border border-[#153534]/12 bg-white px-6 shadow-xs">
                {saved.map((article) => (
                  <div key={article.id} className="py-5 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
                        {article.categoryName}
                      </span>
                      <h3 className="font-serif text-lg text-[#153534]">
                        <Link to={`/awareness/${article.slug}`} className="hover:underline">
                          {article.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#4E5653] line-clamp-2">{article.summary}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Link
                        to={`/awareness/${article.slug}`}
                        className="rounded-full bg-[#153534] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#153534]/90"
                      >
                        Read
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeSaved(article.id)}
                        className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
