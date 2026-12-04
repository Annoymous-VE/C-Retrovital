import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../../lib/apiClient';
import { buildResponsiveSrcSet, optimizeImageUrl } from '../../../lib/lowData';
import { BookCover } from '../../../components/common/BookCover';
import { Book3DPreview } from '../../../components/common/Book3DPreview';
import { ImpactOpenAccessRibbon } from '../../../components/common/ImpactOpenAccessRibbon';
import { BlurText } from '../../../components/motion/BlurText';
import { BorderGlowCard } from '../../../components/motion/BorderGlowCard';
import { HorizontalDriftWall } from '../../../components/motion/HorizontalDriftWall';
import { MagneticButton } from '../../../components/motion/MagneticButton';
import { ShinyText } from '../../../components/motion/ShinyText';
import { SpotlightCard } from '../../../components/motion/SpotlightCard';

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
    headline: 'Calm grounding tools for everyday wellbeing.',
    copy: 'Accessible workbooks and reflection guides written in plain language—built to support steady routines without jargon.',
    image:
      'https://images.unsplash.com/photo-1561438808-deaffc7298a5?auto=format&fit=crop&w=720&q=70',
    imageAlt: 'Misty forest canopy representing calm and mental clarity',
  },
  {
    id: 'education',
    label: 'Education',
    topicName: 'Education',
    headline: 'Sustainable study habits without burnout.',
    copy: 'Guides built for young learners and adult returners—helping people learn deeply while protecting rest and focus.',
    image:
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=720&q=70',
    imageAlt: 'Warm sunlit library bookshelves filled with study materials',
  },
  {
    id: 'community',
    label: 'Community',
    topicName: 'Community',
    headline: 'Strengthening local circles and shared spaces.',
    copy: 'Toolkits for book swaps, peer listening circles, and neighbourhood initiatives that bring people together offline.',
    image:
      'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=720&q=70',
    imageAlt: 'Open book pages symbolising shared stories and community learning',
  },
];

const FEATURED_FALLBACK = {
  title: 'Calm Grounding Routines for Everyday Focus',
  topic: 'Mental Health',
};

export function HomePage() {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    apiFetch<Ebook[]>('/ebooks').then(setEbooks).catch(() => {});
    apiFetch<Article[]>('/articles?limit=3').then(setArticles).catch(() => {});
  }, []);

  const heroBook = ebooks[0] || FEATURED_FALLBACK;

  return (
    <div className="space-y-16">
      {/* 1. Grounded Editorial Split Hero with Gradient & Three.js 3D Book */}
      <section className="gradient-hero-canvas rounded-3xl border border-[#153534]/10 p-6 sm:p-10 grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-7 space-y-6 animate-fade-up">
          <span className="inline-block glass-surface-light rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#8A6820]">
            UK Social-Impact Digital Publishing
          </span>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.08] text-[#153534]">
            <BlurText text="A better future starts with">
              <span className="italic text-[#B54E33]">access,</span>{' '}
              knowledge, and{' '}
              <span className="underline decoration-[#D6B979] decoration-4 underline-offset-8">
                community.
              </span>
            </BlurText>
          </h1>

          <p className="text-base sm:text-lg text-[#222927] max-w-xl leading-relaxed">
            Retrovital is a prospective UK Community Interest Company offering £1.99 instant
            e-books, un-gated free resources, and a £4.99/month membership sustaining youth mental
            health and education work.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <MagneticButton>
              <Link
                to="/store"
                className="inline-block rounded-full bg-[#153534] text-white px-6 py-3 text-sm font-semibold hover:bg-[#153534]/90 transition-colors"
              >
                Explore £1.99 E-Books
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link
                to="/resources"
                className="inline-block rounded-full bg-[#B54E33] text-white px-6 py-3 text-sm font-semibold hover:bg-[#9D4129] transition-colors"
              >
                Free Resources
              </Link>
            </MagneticButton>
            <Link
              to="/membership"
              className="rounded-full glass-surface-light text-[#153534] px-6 py-3 text-sm font-semibold hover:bg-white transition-colors"
            >
              Join for £4.99/mo
            </Link>
          </div>
        </div>

        {/* Interactive 3D Three.js Book Showcase */}
        <div className="lg:col-span-5 animate-fade-up">
          <Book3DPreview
            title={heroBook.title}
            topic={heroBook.topic}
            coverImage={'cover_image' in heroBook ? heroBook.cover_image : undefined}
            accentLabel="£1.99 DIGITAL"
            heightClass="h-80 sm:h-96"
          />
        </div>
      </section>

      {/* 2. Equal-Sized 3-Pillar Cards Sliding Automatically Left-to-Right */}
      <section aria-labelledby="pillars-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#153534]/15 pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
              Three Core Pillars
            </p>
            <h2 id="pillars-heading" className="font-serif text-3xl text-[#153534]">
              Why We Publish
            </h2>
          </div>
          <Link to="/awareness" className="text-sm font-semibold text-[#153534] hover:underline">
            Explore Awareness Hub →
          </Link>
        </div>

        <div
          className="marquee-container relative overflow-hidden py-1"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
          }}
        >
          <div className="animate-marquee-ltr gap-6 pr-6 items-stretch">
            {[...PILLARS, ...PILLARS, ...PILLARS, ...PILLARS].map((pillar, copyIdx) => {
              const isDuplicate = copyIdx >= PILLARS.length;
              const pillarIdx = copyIdx % PILLARS.length;
              return (
                <SpotlightCard
                  key={`${pillar.id}-${copyIdx}`}
                  spotlightColor={
                    pillarIdx === 0
                      ? 'rgba(21, 53, 52, 0.11)'
                      : pillarIdx === 1
                        ? 'rgba(181, 78, 51, 0.10)'
                        : 'rgba(138, 104, 32, 0.10)'
                  }
                  className="w-[320px] sm:w-[356px] shrink-0 rounded-2xl glass-surface-light shadow-xs border border-[#153534]/10 flex flex-col justify-between"
                >
                  <div aria-hidden={isDuplicate ? true : undefined} className="flex-1 flex flex-col">
                    <img
                      src={optimizeImageUrl(pillar.image, 480)}
                      srcSet={buildResponsiveSrcSet(pillar.image, [360, 640])}
                      sizes="(max-width: 768px) 320px, 356px"
                      alt={isDuplicate ? '' : pillar.imageAlt}
                      width={356}
                      height={176}
                      loading="lazy"
                      className="w-full h-44 object-cover"
                    />
                    <div className="p-6 space-y-2.5 flex-1">
                      <span className="inline-block rounded-full bg-[#E9EFEA] px-3 py-0.5 text-xs font-semibold text-[#153534]">
                        {pillar.label}
                      </span>
                      <h3 className="font-serif text-xl text-[#153534] leading-snug min-h-[3.25rem]">
                        {pillar.headline}
                      </h3>
                      <p className="text-sm text-[#4E5653] leading-relaxed">{pillar.copy}</p>
                    </div>
                  </div>

                  <div
                    aria-hidden={isDuplicate ? true : undefined}
                    className="px-6 pb-6 pt-3 flex flex-wrap gap-4 text-xs font-semibold border-t border-stone-100"
                  >
                    <Link
                      to={`/store?topic=${encodeURIComponent(pillar.topicName)}`}
                      tabIndex={isDuplicate ? -1 : undefined}
                      className="text-[#153534] hover:underline"
                    >
                      Browse E-Books →
                    </Link>
                    <Link
                      to={`/awareness?category=${pillar.id}`}
                      tabIndex={isDuplicate ? -1 : undefined}
                      className="text-[#B54E33] hover:underline"
                    >
                      Read Stories →
                    </Link>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured E-Books Horizontal DriftWall */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#153534]/15 pb-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
              Digital Shop
            </p>
            <h2 className="font-serif text-3xl text-[#153534]">Curated E-Books</h2>
          </div>
          <Link to="/store" className="text-sm font-semibold text-[#153534] hover:underline">
            View all e-books →
          </Link>
        </div>

        <HorizontalDriftWall
          items={ebooks}
          keyExtractor={(ebook) => ebook.id}
          lanes={2}
          speed={32}
          variance={0.35}
          liftPx={42}
          pauseOnHover={true}
          tileClassName="w-auto"
          renderItem={(ebook, _index, isDuplicate) => (
            <Link
              to={`/store/${ebook.slug}`}
              tabIndex={isDuplicate ? -1 : undefined}
              aria-label={`View ${ebook.title}`}
              className="group block rounded-[6px] focus-visible:outline-2 focus-visible:outline-[#B54E33]"
            >
              <BookCover
                title={ebook.title}
                topic={ebook.topic}
                coverImage={ebook.cover_image}
                isEarlyAccess={ebook.is_early_access}
              />
            </Link>
          )}
        />
      </section>

      {/* 4. Editorial Awareness Hub Feed Preview */}
      <section className="rounded-3xl glass-surface-light p-6 sm:p-10 space-y-4 shadow-xs">
        <div className="flex items-end justify-between border-b border-[#153534]/10 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
              Awareness Hub
            </p>
            <h2 className="font-serif text-3xl text-[#153534]">Latest Stories &amp; Guides</h2>
          </div>
          <Link to="/awareness" className="text-sm font-semibold text-[#153534] hover:underline">
            Open Awareness Hub →
          </Link>
        </div>

        <div className="divide-y divide-[#153534]/10">
          {articles.map((article) => (
            <article key={article.id} className="py-5 flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0 space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">
                  {article.category.name} · {article.author_name}
                </span>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-[#153534]">
                  <Link to={`/awareness/${article.slug}`} className="hover:underline">
                    {article.title}
                  </Link>
                </h3>
                <p className="text-sm text-[#4E5653] line-clamp-2">{article.summary}</p>
              </div>
              {article.cover_image && (
                <Link to={`/awareness/${article.slug}`} className="shrink-0">
                  <img
                    src={optimizeImageUrl(article.cover_image, 260)}
                    srcSet={buildResponsiveSrcSet(article.cover_image, [200, 320])}
                    sizes="128px"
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

      {/* 5. Impact & Open Access Ribbon ("How Your Purchase Helps") */}
      <ImpactOpenAccessRibbon context="store" />

      {/* 6. Membership Spotlight Banner with BorderGlow & ShinyText */}
      <BorderGlowCard className="shadow-lg" innerClassName="gradient-forest-rich text-[#FAF7F1] p-8 sm:p-12 grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8 space-y-3">
          <span className="inline-block glass-surface-dark rounded-full px-3.5 py-1 text-xs font-semibold">
            <ShinyText text="£4.99 / Month Membership" />
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF7F1]">
            Unlock bonus member guides and early access to upcoming e-books.
          </h2>
          <p className="text-sm sm:text-base text-[#FAF7F1]/85 max-w-2xl">
            Join Retrovital as a monthly member to sustain our educational publishing and access
            our members-only digital library.
          </p>
        </div>
        <div className="lg:col-span-4 flex lg:justify-end">
          <MagneticButton>
            <Link
              to="/membership"
              className="inline-block rounded-full bg-[#B54E33] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#9D4129] transition-colors"
            >
              View Membership Plan →
            </Link>
          </MagneticButton>
        </div>
      </BorderGlowCard>
    </div>
  );
}
