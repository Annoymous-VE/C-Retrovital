import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { formatGbp } from '../../../lib/formatCurrency';
import { useCartStore } from '../../cart/cartStore';
import { BookCover } from '../../../components/common/BookCover';

interface Ebook {
  id: number;
  title: string;
  slug: string;
  short_description: string;
  price_pence: number;
  cover_image: string;
  topic: string;
  is_early_access: boolean;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  cover_image: string;
  author_name: string;
  category: { name: string; slug: string };
}

interface PillarInfo {
  id: 'mental-health' | 'education' | 'community';
  label: string;
  topicName: string;
  headline: string;
  copy: string;
  image: string;
  imageAlt: string;
}

const PILLARS: PillarInfo[] = [
  {
    id: 'mental-health',
    label: 'Mental Health',
    topicName: 'Mental Health',
    headline: 'Practical, calm grounding tools for everyday wellbeing.',
    copy: 'Accessible workbooks and reflection guides written in plain language—designed to support steady routines without overwhelming jargon.',
    image:
      'https://images.unsplash.com/photo-1561438808-deaffc7298a5?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Misty forest canopy representing calm and mental clarity',
  },
  {
    id: 'education',
    label: 'Education',
    topicName: 'Education',
    headline: 'Sustainable study habits without burnout.',
    copy: 'Guides built for students, lifelong learners, and adult returners—helping people learn deeply while protecting rest and focus.',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Warm sunlit library bookshelves filled with study materials',
  },
  {
    id: 'community',
    label: 'Community',
    topicName: 'Community',
    headline: 'Strengthening local circles and shared spaces.',
    copy: 'Toolkits for book swaps, peer listening groups, and neighbourhood initiatives that bring people together offline.',
    image:
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'Open book pages symbolising shared stories and community learning',
  },
];

export function HomePage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const { items: cartItems, addEbook } = useCartStore();

  useEffect(() => {
    apiFetch<Ebook[]>('/ebooks').then((data) => setEbooks(data.slice(0, 3))).catch(() => {});
    apiFetch<Article[]>('/articles?limit=3').then(setArticles).catch(() => {});
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActivePillarIndex((prev) => (prev + 1) % PILLARS.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  return (
    <div className="space-y-20">
      {/* 1. Dynamic Editorial Hero (clean without topic tags or membership button) */}
      <section className="grid gap-12 lg:grid-cols-12 items-center pt-2">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] text-[#183B3A]">
            A better future starts with{' '}
            <span className="italic text-[#D77D61]">access,</span>{' '}
            knowledge, and{' '}
            <span className="italic text-[#D6B979]">community.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#343A38]/90 max-w-xl leading-relaxed">
            Retrovital is a UK social-impact digital publisher offering thoughtful £1.99 e-books,
            an open Awareness Hub, and a £4.99/month membership that sustains our mission.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/store"
              className="rounded-full bg-[#183B3A] text-white px-6 py-3 text-sm font-semibold hover:bg-[#183B3A]/90 transition-colors"
            >
              Explore E-Book Store
            </Link>
            <Link
              to="/awareness"
              className="rounded-full bg-[#D77D61] text-white px-6 py-3 text-sm font-semibold hover:bg-[#D77D61]/90 transition-colors"
            >
              Read Awareness Hub
            </Link>
          </div>
        </div>

        {/* Layered Photo Collage with Gentle Float */}
        <div className="lg:col-span-5 relative animate-fade-up">
          <div className="group relative overflow-hidden rounded-3xl border border-[#183B3A]/10 bg-white shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=900&q=80"
              alt="Reader enjoying a calm moment with a book in warm natural light"
              width={540}
              height={620}
              fetchPriority="high"
              className="w-full h-[360px] sm:h-[420px] object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#183B3A]/75 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-[#F5F0E6]">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D6B979]">
                Social-Impact Publishing
              </p>
              <p className="font-serif text-xl mt-0.5">
                Every guide supports mental health, education &amp; community work.
              </p>
            </div>
          </div>

          {/* Floating Accent Card */}
          <div className="hidden sm:flex items-center gap-3 rounded-2xl border border-[#183B3A]/15 bg-white/95 backdrop-blur-sm px-4 py-3 shadow-lg absolute -bottom-5 -left-6 animate-float-slow">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#D77D61] text-white text-sm font-bold">
              £1.99
            </span>
            <div className="text-xs">
              <p className="font-semibold text-[#183B3A]">Digital E-Books</p>
              <p className="text-[#343A38]/70">Instant access after checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Auto-Sliding Mission Carousel (no topic tags) */}
      <section
        aria-label="Why we publish"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="rounded-3xl border border-[#183B3A]/10 bg-white p-6 sm:p-10 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#183B3A]/10 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
              Three Core Pillars
            </p>
            <h2 className="font-serif text-3xl text-[#183B3A]">Why We Publish</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="rounded-full border border-[#183B3A]/15 px-3 py-1 text-xs font-medium text-[#343A38] hover:border-[#183B3A]/40 cursor-pointer"
            >
              {isPaused ? 'Play' : 'Pause'}
            </button>
            <div className="flex items-center gap-1.5" role="group" aria-label="Slide indicators">
              {PILLARS.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  aria-label={`Show slide ${idx + 1}`}
                  aria-pressed={activePillarIndex === idx}
                  onClick={() => setActivePillarIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    activePillarIndex === idx
                      ? 'w-7 bg-[#183B3A]'
                      : 'w-2 bg-[#183B3A]/20 hover:bg-[#183B3A]/40'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sliding Track */}
        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${activePillarIndex * 100}%)` }}
          >
            {PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                className="w-full shrink-0 grid gap-8 lg:grid-cols-12 items-center"
              >
                <div className="lg:col-span-6 overflow-hidden rounded-2xl">
                  <img
                    src={pillar.image}
                    alt={pillar.imageAlt}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="w-full h-64 sm:h-72 object-cover"
                  />
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#183B3A]">
                    {pillar.headline}
                  </h3>
                  <p className="text-sm sm:text-base text-[#343A38]/85 leading-relaxed">
                    {pillar.copy}
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2 text-sm font-semibold">
                    <Link
                      to={`/store?topic=${encodeURIComponent(pillar.topicName)}`}
                      className="text-[#183B3A] hover:underline"
                    >
                      Browse {pillar.label} E-Books →
                    </Link>
                    <Link
                      to={`/awareness?category=${pillar.id}`}
                      className="text-[#D77D61] hover:underline"
                    >
                      Read {pillar.label} Stories →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured E-Books Grid */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#183B3A]/15 pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
              Digital Shop
            </p>
            <h2 className="font-serif text-3xl text-[#183B3A]">Curated E-Books</h2>
          </div>
          <Link to="/store" className="text-sm font-semibold text-[#183B3A] hover:underline">
            View all e-books →
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {ebooks.map((ebook) => {
            const inCart = cartItems.find((i) => i.id === `ebook-${ebook.id}`);
            return (
              <article
                key={ebook.id}
                className="group rounded-2xl border border-[#183B3A]/8 bg-[#FAF8F4] p-5 flex flex-col justify-between transition-colors hover:bg-white hover:border-[#183B3A]/20"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                      ebook.is_early_access
                        ? 'bg-[#D6B979] text-[#183B3A]'
                        : 'bg-[#D77D61] text-white'
                    }`}
                  >
                    {ebook.is_early_access ? 'Early Access' : ebook.topic}
                  </span>
                  <Link
                    to={`/store/${ebook.slug}`}
                    aria-label={`View details for ${ebook.title}`}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[#183B3A]/10 text-[#183B3A] hover:bg-[#183B3A] hover:text-white transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H9M17 7v8" />
                    </svg>
                  </Link>
                </div>

                <Link to={`/store/${ebook.slug}`} className="my-6 flex justify-center">
                  <BookCover
                    title={ebook.title}
                    topic={ebook.topic}
                    coverImage={ebook.cover_image}
                    isEarlyAccess={ebook.is_early_access}
                  />
                </Link>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <h3 className="min-w-0 truncate text-sm font-medium text-[#343A38] font-sans">
                    <Link to={`/store/${ebook.slug}`} className="hover:text-[#183B3A] hover:underline">
                      {ebook.title}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-semibold text-[#183B3A] tabular-nums">
                      {formatGbp(ebook.price_pence)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addEbook(ebook)}
                      aria-label={`Add ${ebook.title} to cart`}
                      className="rounded-full bg-[#183B3A] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#D77D61] transition-colors cursor-pointer"
                    >
                      {inCart ? `+ (${inCart.quantity})` : '+ Add'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Editorial Awareness Hub Feed Preview */}
      <section className="rounded-3xl border border-[#183B3A]/10 bg-white p-6 sm:p-10 space-y-4 shadow-xs">
        <div className="flex items-end justify-between border-b border-[#183B3A]/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
              Awareness Hub
            </p>
            <h2 className="font-serif text-3xl text-[#183B3A]">Latest Stories &amp; Guides</h2>
          </div>
          <Link to="/awareness" className="text-sm font-semibold text-[#183B3A] hover:underline">
            Open Awareness Hub →
          </Link>
        </div>

        <div className="divide-y divide-[#183B3A]/10">
          {articles.map((article) => (
            <article key={article.id} className="py-5 flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D77D61]">
                  {article.category.name} · {article.author_name}
                </span>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-[#183B3A]">
                  <Link to={`/awareness/${article.slug}`} className="hover:underline">
                    {article.title}
                  </Link>
                </h3>
                <p className="text-sm text-[#343A38]/75 line-clamp-2">{article.summary}</p>
              </div>
              {article.cover_image && (
                <Link to={`/awareness/${article.slug}`} className="shrink-0">
                  <img
                    src={article.cover_image}
                    alt={article.title}
                    width={128}
                    height={88}
                    loading="lazy"
                    className="w-24 h-16 sm:w-32 sm:h-22 object-cover rounded-lg"
                  />
                </Link>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* 5. Membership Spotlight Banner */}
      <section className="rounded-3xl bg-[#183B3A] text-[#F5F0E6] p-8 sm:p-12 grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-3">
          <span className="inline-block rounded-full bg-[#D6B979]/20 px-3.5 py-1 text-xs font-semibold text-[#D6B979]">
            £4.99 / Month Membership
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F5F0E6]">
            Unlock bonus member guides and early access to upcoming e-books.
          </h2>
          <p className="text-sm sm:text-base text-[#F5F0E6]/80 max-w-2xl">
            Join Retrovital as a monthly member to support our educational publishing and access
            our members-only digital library.
          </p>
        </div>
        <div className="lg:col-span-4 flex lg:justify-end">
          <Link
            to="/membership"
            className="rounded-full bg-[#D77D61] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#D77D61]/90 transition-colors"
          >
            View Membership Plan →
          </Link>
        </div>
      </section>
    </div>
  );
}
