import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useAuthStore } from '../../auth/authStore';
import { ErrorState, LoadingState } from '../../../components/common/StatusStates';

interface Order {
  id: number;
  status: string;
  payment_provider?: string;
  total_pence: number;
  customer_name: string;
  customer_email: string;
  segment: string;
  postcode?: string | null;
  marketing_consent: boolean;
  utm_source: string | null;
  affiliate_code: string | null;
}

interface GrantRegion {
  outward_postcode: string;
  orders_count: number;
  contacts_count: number;
  total_count: number;
  segments: string[];
}

interface EbookItem {
  id: number;
  title: string;
  slug: string;
  topic: string;
  price_pence: number;
  is_early_access: boolean;
  product_type?: string;
  sku?: string | null;
  impact_allocation_type?: string;
  funded_units_per_sale?: number;
}

interface ArticleItem {
  id: number;
  title: string;
  slug: string;
  author_name: string;
  is_published: boolean;
  moderation_status?: string;
  category: { id: number; name: string; slug: string };
}

interface ResourceItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  description: string;
}

type AdminTab = 'orders' | 'grant-map' | 'ebooks' | 'articles' | 'resources';

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item'
  );
}

export function AdminPage() {
  const { user, token } = useAuthStore();
  const [tab, setTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [grantRegions, setGrantRegions] = useState<GrantRegion[]>([]);
  const [ebooks, setEbooks] = useState<EbookItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cmsNotice, setCmsNotice] = useState<string | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Quick-add E-book / Physical SKU state
  const [ebookTitle, setEbookTitle] = useState('');
  const [ebookTopic, setEbookTopic] = useState('Mental Health');
  const [ebookPricePence, setEbookPricePence] = useState(199);
  const [ebookProductType, setEbookProductType] = useState<'digital' | 'physical'>('digital');
  const [ebookImpactType, setEbookImpactType] = useState<'none' | 'buy_one_fund_one'>('none');

  // Quick-add Resource state
  const [resTitle, setResTitle] = useState('');
  const [resCategory, setResCategory] = useState('Mental Health');
  const [resDescription, setResDescription] = useState('');

  useEffect(() => {
    if (!token || !user?.is_admin) {
      setLoading(false);
      return;
    }
    Promise.all([
      apiFetch<Order[]>('/admin/orders', {}, token),
      apiFetch<GrantRegion[]>('/admin/grant-map', {}, token),
      apiFetch<EbookItem[]>('/ebooks'),
      apiFetch<ArticleItem[]>('/admin/articles', {}, token),
      apiFetch<ResourceItem[]>('/resources'),
    ])
      .then(([ordersData, grantData, ebooksData, articlesData, resourcesData]) => {
        setOrders(ordersData);
        setGrantRegions(grantData);
        setEbooks(ebooksData);
        setArticles(articlesData);
        setResources(resourcesData);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, user]);

  if (!user?.is_admin) {
    return <ErrorState message="Admin access required." />;
  }
  if (loading) return <LoadingState message="Loading admin dashboard…" />;
  if (error) return <ErrorState message={error} />;

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'grant-map', label: `Grant Map (${grantRegions.length})` },
    { id: 'ebooks', label: `Catalogue (${ebooks.length})` },
    { id: 'articles', label: `Articles (${articles.length})` },
    { id: 'resources', label: `Resources (${resources.length})` },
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

  async function handleCreateEbook(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setCmsNotice(null);
    const created = await apiFetch<EbookItem>(
      '/admin/ebooks',
      {
        method: 'POST',
        body: JSON.stringify({
          title: ebookTitle.trim(),
          slug: `${slugify(ebookTitle)}-${Date.now().toString().slice(-4)}`,
          short_description: `${ebookTitle.trim()} practical Retrovital CIC guide.`,
          description: `${ebookTitle.trim()} practical Retrovital CIC guide built for learners and community members.`,
          price_pence: Number(ebookPricePence),
          topic: ebookTopic,
          product_type: ebookProductType,
          sku: `RV-${ebookProductType === 'physical' ? 'PH' : 'EB'}-${Date.now().toString().slice(-4)}`,
          requires_shipping: ebookProductType === 'physical',
          impact_allocation_type: ebookImpactType,
          funded_units_per_sale: ebookImpactType === 'buy_one_fund_one' ? 1 : 0,
        }),
      },
      token,
    );
    setEbooks((prev) => [created, ...prev]);
    setEbookTitle('');
    setCmsNotice(`Added "${created.title}" to catalogue.`);
  }

  async function handleDeleteEbook(id: number) {
    if (!token) return;
    await apiFetch<void>(`/admin/ebooks/${id}`, { method: 'DELETE' }, token);
    setEbooks((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleToggleArticlePublish(article: ArticleItem) {
    if (!token) return;
    const updated = await apiFetch<ArticleItem>(
      `/admin/articles/${article.id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ is_published: !article.is_published }),
      },
      token,
    );
    setArticles((prev) => prev.map((item) => (item.id === article.id ? updated : item)));
  }

  async function handleDeleteArticle(id: number) {
    if (!token) return;
    await apiFetch<void>(`/admin/articles/${id}`, { method: 'DELETE' }, token);
    setArticles((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleCreateResource(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setCmsNotice(null);
    const created = await apiFetch<ResourceItem>(
      '/admin/resources',
      {
        method: 'POST',
        body: JSON.stringify({
          title: resTitle.trim(),
          slug: `${slugify(resTitle)}-${Date.now().toString().slice(-4)}`,
          description: resDescription.trim(),
          category: resCategory,
        }),
      },
      token,
    );
    setResources((prev) => [created, ...prev]);
    setResTitle('');
    setResDescription('');
    setCmsNotice(`Published free resource "${created.title}".`);
  }

  async function handleDeleteResource(id: number) {
    if (!token) return;
    await apiFetch<void>(`/admin/resources/${id}`, { method: 'DELETE' }, token);
    setResources((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">CMS &amp; Orders</p>
        <h1 className="font-serif text-3xl text-[#153534]">Admin Overview</h1>
        <p className="text-sm text-[#4E5653]">
          Inspect orders, payment providers, UK grant postcode mapping, GDPR consent, UTM/affiliate
          attribution, and manage catalogue, articles, and free resources.
        </p>
      </div>

      {cmsNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#153534]/20 bg-[#E9EFEA] px-4 py-2.5 text-sm text-[#153534]"
        >
          {cmsNotice}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {tabs.map((t, idx) => {
          const selected = tab === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls="admin-tabpanel"
              tabIndex={selected ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer ${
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

      <div id="admin-tabpanel" role="tabpanel">
        {tab === 'orders' && (
          <div className="overflow-x-auto rounded-2xl border border-[#153534]/12 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F8] text-[#153534]">
                <tr>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Segment / Postcode</th>
                  <th className="p-3.5">Gateway</th>
                  <th className="p-3.5">Total</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">GDPR</th>
                  <th className="p-3.5">UTM / Affiliate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3.5 font-semibold text-[#153534] tabular-nums">#{o.id}</td>
                    <td className="p-3.5">
                      <div className="font-medium text-[#222927]">{o.customer_name}</div>
                      <div className="text-xs text-[#4E5653]">{o.customer_email}</div>
                    </td>
                    <td className="p-3.5 text-[#222927]">
                      <div className="capitalize">{o.segment}</div>
                      <div className="font-mono text-xs text-[#4E5653]">{o.postcode || '-'}</div>
                    </td>
                    <td className="p-3.5 uppercase text-xs font-semibold text-[#4E5653]">
                      {o.payment_provider || 'stripe'}
                    </td>
                    <td className="p-3.5 font-semibold tabular-nums text-[#153534]">
                      {formatGbp(o.total_pence)}
                    </td>
                    <td className="p-3.5 uppercase text-xs font-semibold text-[#153534]">{o.status}</td>
                    <td className="p-3.5 text-[#222927]">{o.marketing_consent ? 'Opted in' : 'No'}</td>
                    <td className="p-3.5 text-xs text-[#4E5653]">
                      {o.utm_source || '-'} / {o.affiliate_code || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'grant-map' && (
          <div className="overflow-x-auto rounded-2xl border border-[#153534]/12 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F8] text-[#153534]">
                <tr>
                  <th className="p-3.5">UK Outward Postcode</th>
                  <th className="p-3.5">Orders</th>
                  <th className="p-3.5">Contacts</th>
                  <th className="p-3.5">Total Reach</th>
                  <th className="p-3.5">Audience Segments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {grantRegions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-5 text-center text-sm text-[#4E5653]">
                      No UK postcodes recorded yet. Submit checkout or newsletter capture with a
                      postcode to populate CIC grant area counts.
                    </td>
                  </tr>
                ) : (
                  grantRegions.map((region) => (
                    <tr key={region.outward_postcode}>
                      <td className="p-3.5 font-mono font-semibold text-[#153534]">
                        {region.outward_postcode}
                      </td>
                      <td className="p-3.5 tabular-nums">{region.orders_count}</td>
                      <td className="p-3.5 tabular-nums">{region.contacts_count}</td>
                      <td className="p-3.5 font-semibold tabular-nums text-[#B54E33]">
                        {region.total_count}
                      </td>
                      <td className="p-3.5 text-xs text-[#4E5653]">{region.segments.join(', ')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'ebooks' && (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateEbook}
              className="rounded-2xl border border-[#153534]/12 bg-white p-5 grid gap-3 sm:grid-cols-6 items-end"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">
                  New Product Title
                </label>
                <input
                  required
                  value={ebookTitle}
                  onChange={(e) => setEbookTitle(e.target.value)}
                  placeholder="e.g. Exam Calm Pocket Guide"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">Topic</label>
                <select
                  value={ebookTopic}
                  onChange={(e) => setEbookTopic(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="Mental Health">Mental Health</option>
                  <option value="Education">Education</option>
                  <option value="Community">Community</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">
                  Type / Impact
                </label>
                <select
                  value={`${ebookProductType}:${ebookImpactType}`}
                  onChange={(e) => {
                    const [ptype, itype] = e.target.value.split(':');
                    setEbookProductType(ptype as 'digital' | 'physical');
                    setEbookImpactType(itype as 'none' | 'buy_one_fund_one');
                  }}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="digital:none">Digital E-Book</option>
                  <option value="physical:buy_one_fund_one">Physical (Buy 1 Fund 1)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">
                  Price (pence)
                </label>
                <input
                  type="number"
                  min={1}
                  value={ebookPricePence}
                  onChange={(e) => setEbookPricePence(Number(e.target.value))}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary justify-center text-sm">
                Add Item
              </button>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-[#153534]/12 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F8] text-[#153534]">
                  <tr>
                    <th className="p-3.5">Title</th>
                    <th className="p-3.5">SKU / Type</th>
                    <th className="p-3.5">Topic</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {ebooks.map((e) => (
                    <tr key={e.id}>
                      <td className="p-3.5 font-medium text-[#153534]">{e.title}</td>
                      <td className="p-3.5 text-xs text-[#4E5653]">
                        {e.sku || '-'} · {e.product_type || 'digital'}
                        {e.impact_allocation_type === 'buy_one_fund_one' ? ' · Buy 1 Fund 1' : ''}
                      </td>
                      <td className="p-3.5 text-[#222927]">{e.topic}</td>
                      <td className="p-3.5 tabular-nums text-[#153534]">{formatGbp(e.price_pence)}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteEbook(e.id)}
                          className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'articles' && (
          <div className="overflow-x-auto rounded-2xl border border-[#153534]/12 bg-white shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F7F9F8] text-[#153534]">
                <tr>
                  <th className="p-3.5">Title</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {articles.map((a) => (
                  <tr key={a.id}>
                    <td className="p-3.5 font-medium text-[#153534]">{a.title}</td>
                    <td className="p-3.5 text-[#4E5653]">{a.author_name}</td>
                    <td className="p-3.5 text-[#222927]">{a.category.name}</td>
                    <td className="p-3.5 text-xs font-semibold uppercase text-[#153534]">
                      {a.is_published ? 'Published' : 'Hidden / Pending'}
                    </td>
                    <td className="p-3.5 flex gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleArticlePublish(a)}
                        className="text-xs font-semibold text-[#153534] hover:underline cursor-pointer"
                      >
                        {a.is_published ? 'Hide' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArticle(a.id)}
                        className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'resources' && (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateResource}
              className="rounded-2xl border border-[#153534]/12 bg-white p-5 grid gap-3 sm:grid-cols-5 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">Title</label>
                <input
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder="Free guide title"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">Category</label>
                <select
                  value={resCategory}
                  onChange={(e) => setResCategory(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="Mental Health">Mental Health</option>
                  <option value="Education">Education</option>
                  <option value="Community">Community</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4E5653] mb-1">
                  Description
                </label>
                <input
                  required
                  value={resDescription}
                  onChange={(e) => setResDescription(e.target.value)}
                  placeholder="Short summary for learners..."
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <button type="submit" className="btn-primary justify-center text-sm">
                Add Resource
              </button>
            </form>

            <div className="overflow-x-auto rounded-2xl border border-[#153534]/12 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F9F8] text-[#153534]">
                  <tr>
                    <th className="p-3.5">Title</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {resources.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3.5 font-medium text-[#153534]">{r.title}</td>
                      <td className="p-3.5 text-[#222927]">{r.category}</td>
                      <td className="p-3.5 text-xs text-[#4E5653]">{r.description}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(r.id)}
                          className="text-xs font-semibold text-[#B54E33] hover:underline cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
