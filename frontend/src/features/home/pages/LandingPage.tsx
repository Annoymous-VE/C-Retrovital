import { Link } from 'react-router-dom';
import { useAuthStore } from '../../auth/authStore';
import { BlurText } from '../../../components/motion/BlurText';
import { MagneticButton } from '../../../components/motion/MagneticButton';

/**
 * Entry landing page introducing Retrovital CIC with direct onboarding
 * to create an account, sign in, or continue to the main site.
 */
export function LandingPage() {
  const { user } = useAuthStore();

  return (
    <div className="mx-auto max-w-5xl py-6 sm:py-12 space-y-12">
      <section className="gradient-hero-canvas rounded-3xl border border-[#153534]/12 p-8 sm:p-14 text-center space-y-6 shadow-xs">
        <span className="inline-block glass-surface-light rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#8A6820]">
          Retrovital · Prospective UK Community Interest Company
        </span>

        <h1 className="mx-auto max-w-3xl font-serif text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.08] text-[#153534]">
          <BlurText text="Empowering youth wellbeing,">
            <span className="italic text-[#B54E33]">education,</span> and{' '}
            <span className="underline decoration-[#D6B979] decoration-4 underline-offset-8">
              community access.
            </span>
          </BlurText>
        </h1>

        <p className="mx-auto max-w-2xl text-base sm:text-lg text-[#222927] leading-relaxed">
          Join Retrovital to access £1.99 instant-download e-books, £4.99/month member toolkits,
          and free community mental health and study resources.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          {user ? (
            <MagneticButton>
              <Link
                to="/home"
                className="inline-block rounded-full bg-[#153534] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#153534]/90 transition-colors"
              >
                Enter Main Site →
              </Link>
            </MagneticButton>
          ) : (
            <>
              <MagneticButton>
                <Link
                  to="/login?mode=register&redirect=/home"
                  className="inline-block rounded-full bg-[#B54E33] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#9D4129] transition-colors"
                >
                  Get Started — Create Account
                </Link>
              </MagneticButton>
              <Link
                to="/login?redirect=/home"
                className="rounded-full glass-surface-light px-6 py-3.5 text-sm font-semibold text-[#153534] hover:bg-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/home"
                className="text-sm font-semibold text-[#153534] hover:text-[#B54E33] hover:underline px-2"
              >
                Explore as Guest →
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-2xl glass-surface-light border border-[#153534]/10 p-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">£1.99 Digital</p>
          <h2 className="font-serif text-xl text-[#153534]">Instant E-Books</h2>
          <p className="text-sm text-[#4E5653] leading-relaxed">
            Practical, plain-language guides on mental health, study skills, and community spaces.
          </p>
        </div>

        <div className="rounded-2xl glass-surface-light border border-[#153534]/10 p-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">£4.99 / Month</p>
          <h2 className="font-serif text-xl text-[#153534]">Supporter Membership</h2>
          <p className="text-sm text-[#4E5653] leading-relaxed">
            Sustain youth outreach across the UK and unlock early-access and member-only resources.
          </p>
        </div>

        <div className="rounded-2xl glass-surface-light border border-[#153534]/10 p-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B54E33]">Open Access</p>
          <h2 className="font-serif text-xl text-[#153534]">Free Awareness Hub</h2>
          <p className="text-sm text-[#4E5653] leading-relaxed">
            Read community stories, share your own blog post, and download free wellbeing sheets.
          </p>
        </div>
      </section>
    </div>
  );
}
