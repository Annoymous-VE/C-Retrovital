import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#183B3A]/15 bg-[#183B3A] text-[#F5F0E6] mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-8 sm:grid-cols-3 text-sm">
        <div>
          <p className="font-serif text-xl text-[#F5F0E6]" translate="no">Retrovital</p>
          <p className="mt-2 text-[#F5F0E6]/80 leading-relaxed">
            A better future starts with access, knowledge and community. UK social-impact digital
            publishing.
          </p>
        </div>
        <div>
          <p className="font-semibold text-[#D6B979] uppercase tracking-wider text-xs">Explore</p>
          <ul className="mt-3 space-y-2 text-[#F5F0E6]/85">
            <li><Link to="/store" className="hover:text-white hover:underline">E-Book Store (£1.99)</Link></li>
            <li><Link to="/membership" className="hover:text-white hover:underline">Membership (£4.99/mo)</Link></li>
            <li><Link to="/awareness" className="hover:text-white hover:underline">Awareness Hub</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-[#D6B979] uppercase tracking-wider text-xs">Demo Notice</p>
          <p className="mt-3 text-[#F5F0E6]/80 leading-relaxed">
            Sample content and placeholder copy. Replace with client-approved material before
            production launch.
          </p>
        </div>
      </div>
    </footer>
  );
}
