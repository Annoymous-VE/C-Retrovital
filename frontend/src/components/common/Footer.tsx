import { Link } from 'react-router-dom';
import { useAuthStore } from '../../features/auth/authStore';

export function Footer() {
  const { user } = useAuthStore();
  return (
    <footer className="border-t border-[#153534]/15 bg-[#153534] text-[#FAF7F1] mt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-sm">
        <div>
          <p className="font-serif text-xl text-[#FAF7F1]" translate="no">
            Retrovital
          </p>
          <p className="mt-2 text-[#FAF7F1]/85 leading-relaxed">
            Prospective UK Community Interest Company (CIC) tackling youth poverty, education, and
            mental health through accessible publishing.
          </p>
        </div>

        <div>
          <p className="font-semibold text-[#D6B979] uppercase tracking-wider text-xs">
            {user ? 'Explore' : 'Get Started'}
          </p>
          {user ? (
            <ul className="mt-3 space-y-2 text-[#FAF7F1]/90">
              <li>
                <Link to="/store" className="hover:text-white hover:underline">
                  E-Book Store (£1.99)
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-white hover:underline">
                  Membership (£4.99/mo)
                </Link>
              </li>
              <li>
                <Link to="/awareness" className="hover:text-white hover:underline">
                  Awareness Hub
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-white hover:underline">
                  Free Resources
                </Link>
              </li>
            </ul>
          ) : (
            <ul className="mt-3 space-y-2 text-[#FAF7F1]/90">
              <li>
                <Link to="/login?redirect=/store" className="hover:text-white hover:underline">
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  to="/login?mode=register&redirect=/store"
                  className="hover:text-white hover:underline"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          )}
        </div>

        <div>
          <p className="font-semibold text-[#D6B979] uppercase tracking-wider text-xs">
            UK Crisis Support
          </p>
          <ul className="mt-3 space-y-2 text-[#FAF7F1]/90">
            <li>
              <a href="tel:116123" className="hover:text-white hover:underline">
                Samaritans: Call 116 123 (24/7)
              </a>
            </li>
            <li>
              <a
                href="https://giveusashout.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white hover:underline"
              >
                Shout: Text 85258 (Free UK SMS)
              </a>
            </li>
            {user && (
              <li>
                <Link to="/resources#crisis" className="text-[#D6B979] font-medium hover:underline">
                  View all UK support links →
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <p className="font-semibold text-[#D6B979] uppercase tracking-wider text-xs">
            Governance &amp; Privacy
          </p>
          <p className="mt-3 text-[#FAF7F1]/85 leading-relaxed">
            UK GDPR consent-gated updates. Optional postcode data is used solely for anonymised CIC
            grant mapping. Prototype copy pending final CIC sign-off.
          </p>
        </div>
      </div>
    </footer>
  );
}
