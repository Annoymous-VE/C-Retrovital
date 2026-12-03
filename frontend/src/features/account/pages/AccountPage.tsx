import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiFetch, getApiBaseUrl } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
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
  const { items: cartItems, updateQuantity, removeItem, openDrawer } = useCartStore();
  const { saved, removeSaved } = useSavedArticlesStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as ProfileTab) || 'orders';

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
      <div className="max-w-md mx-auto rounded-2xl border border-[#183B3A]/10 bg-white p-8 text-center space-y-4">
        <h1 className="font-serif text-2xl text-[#183B3A]">Profile</h1>
        <p className="text-sm text-[#343A38]/80">
          Please log in to view your profile, purchase history, cart, and saved items.
        </p>
        <Link
          to="/login?redirect=/account"
          className="inline-block rounded-full bg-[#183B3A] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (loading) return <LoadingState message="Loading profile…" />;

  const cartTotalPence = cartItems.reduce((sum, i) => sum + i.unit_price_pence * i.quantity, 0);

  const downloadEbook = async (ebookId: number, title: string) => {
    setDownloadError(null);
    try {
      const resp = await fetch(`${getApiBaseUrl()}/ebooks/${ebookId}/download`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        throw new Error('Unable to download this e-book. Confirm payment or membership status.');
      }
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.toLowerCase().replace(/\s+/g, '-')}.txt`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download failed.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Profile Details Header */}
      <section className="rounded-2xl border border-[#183B3A]/10 bg-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#183B3A] text-xl font-serif text-[#F5F0E6]">
            {(user?.full_name || user?.email || 'R').charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#183B3A]">
              {user?.full_name || 'Retrovital Member'}
            </h1>
            <p className="text-sm text-[#343A38]/75">{user?.email}</p>
          </div>
        </div>

        {subscription?.status === 'active' ? (
          <div className="rounded-xl bg-[#183B3A] px-4 py-2.5 text-sm text-[#F5F0E6]">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#D6B979] block">
              Membership
            </span>
            <span className="font-semibold uppercase">ACTIVE</span>
            <Link to="/member-area" className="ml-3 text-xs font-semibold text-[#D6B979] underline">
              Open Library →
            </Link>
          </div>
        ) : (
          <Link
            to="/membership"
            className="group rounded-xl border border-[#D77D61]/40 bg-[#F5F0E6] px-4 py-2.5 text-sm hover:bg-[#D77D61] hover:text-white transition-colors"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#343A38]/70 group-hover:text-white/85 block">
              Membership
            </span>
            <span className="font-semibold text-[#D77D61] group-hover:text-white uppercase">
              INACTIVE · Subscribe →
            </span>
          </Link>
        )}
      </section>

      {/* Profile Section Tabs: Purchase History | Cart | Saved Items */}
      <div className="flex flex-wrap gap-2 border-b border-[#183B3A]/10 pb-3" role="tablist" aria-label="Profile sections">
        {(
          [
            { id: 'orders', label: `Purchase History (${orders.length})` },
            { id: 'cart', label: `Cart (${cartItems.reduce((s, i) => s + i.quantity, 0)})` },
            { id: 'saved', label: `Saved Items (${saved.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer transition-colors ${
              activeTab === t.id
                ? 'bg-[#183B3A] text-white'
                : 'bg-white border border-[#183B3A]/15 text-[#343A38] hover:border-[#183B3A]/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {downloadError && <ErrorState message={downloadError} />}

      {/* Tab 1: Purchase History */}
      {activeTab === 'orders' && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl text-[#183B3A]">Purchase History</h2>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#183B3A]/10 bg-white p-8 text-center text-sm text-[#343A38]/75">
              You have not placed any orders yet.{' '}
              <Link to="/store" className="text-[#D77D61] font-semibold underline">
                Browse the E-Book Store
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#183B3A]/10 bg-white p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-stone-100 pb-3">
                    <span className="font-semibold text-[#183B3A] tabular-nums">Order #{order.id}</span>
                    <span className="rounded-full bg-[#F5F0E6] px-3 py-0.5 text-xs font-semibold uppercase text-[#183B3A]">
                      {order.status}
                    </span>
                    <span className="font-bold text-[#183B3A] tabular-nums">
                      {formatGbp(order.total_pence)}
                    </span>
                  </div>
                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-4">
                        <span className="text-[#343A38]">
                          {item.title} × {item.quantity}
                        </span>
                        {order.status === 'paid' && item.item_type === 'ebook' && item.ebook_id && (
                          <button
                            type="button"
                            onClick={() => downloadEbook(item.ebook_id!, item.title)}
                            className="rounded-full bg-[#183B3A] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#183B3A]/90 cursor-pointer"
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

      {/* Tab 2: Cart Section */}
      {activeTab === 'cart' && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl text-[#183B3A]">Your Cart</h2>
          {cartItems.length === 0 ? (
            <div className="rounded-2xl border border-[#183B3A]/10 bg-white p-8 text-center text-sm text-[#343A38]/75">
              Your cart is empty.{' '}
              <Link to="/store" className="text-[#D77D61] font-semibold underline">
                Add e-books from the Store
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#183B3A]/10 bg-white p-6 space-y-4 shadow-xs">
              <div className="divide-y divide-stone-100">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#183B3A]">{item.title}</p>
                      <p className="text-xs text-[#343A38]/70 tabular-nums">
                        {formatGbp(item.unit_price_pence)} {item.item_type === 'membership' ? '/ month' : 'each'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.item_type === 'ebook' && (
                        <div className="flex items-center border border-[#183B3A]/20 rounded-full">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2.5 py-1 text-xs cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-xs font-medium tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2.5 py-1 text-xs cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}
                      <span className="font-semibold text-sm text-[#183B3A] tabular-nums">
                        {formatGbp(item.unit_price_pence * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-[#D77D61] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-100 pt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-sm text-[#343A38]/75">Total Bill: </span>
                  <span className="text-xl font-bold text-[#183B3A] tabular-nums">
                    {formatGbp(cartTotalPence)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={openDrawer}
                  className="rounded-full bg-[#D77D61] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D77D61]/90 cursor-pointer"
                >
                  Pay with UPI / NetBanking / Card
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Saved Items (Saved Blogs to Read Later) */}
      {activeTab === 'saved' && (
        <section className="space-y-4">
          <h2 className="font-serif text-2xl text-[#183B3A]">Saved Blogs to Read Later</h2>
          {saved.length === 0 ? (
            <div className="rounded-2xl border border-[#183B3A]/10 bg-white p-8 text-center text-sm text-[#343A38]/75">
              You haven&apos;t bookmarked any articles yet.{' '}
              <Link to="/awareness" className="text-[#D77D61] font-semibold underline">
                Explore the Awareness Hub
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#183B3A]/10 rounded-2xl border border-[#183B3A]/10 bg-white px-6 shadow-xs">
              {saved.map((article) => (
                <div key={article.id} className="py-5 flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
                      {article.categoryName}
                    </span>
                    <h3 className="font-serif text-lg text-[#183B3A]">
                      <Link to={`/awareness/${article.slug}`} className="hover:underline">
                        {article.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#343A38]/75 line-clamp-2">{article.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Link
                      to={`/awareness/${article.slug}`}
                      className="rounded-full bg-[#183B3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#183B3A]/90"
                    >
                      Read
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeSaved(article.id)}
                      className="text-xs text-[#D77D61] hover:underline cursor-pointer"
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
  );
}
