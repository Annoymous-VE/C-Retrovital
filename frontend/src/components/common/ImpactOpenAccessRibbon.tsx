import { Link } from 'react-router-dom';

interface ImpactOpenAccessRibbonProps {
  context?: 'store' | 'awareness' | 'cart';
}

/** Signature ribbon pairing social mission transparency with open crisis support. */
export function ImpactOpenAccessRibbon({ context = 'store' }: ImpactOpenAccessRibbonProps) {
  const copyByContext = {
    store:
      'Every £1.99 digital guide helps sustain our un-gated educational articles and free community downloads across the UK.',
    awareness:
      'All Awareness Hub articles and downloadable resources remain free to read—no sign-up or payment required.',
    cart:
      'Your order supports UK social-impact publishing across mental health, education, and community initiatives.',
  };

  return (
    <aside
      aria-label="Mission and open access notice"
      className="rounded-2xl border border-[#153534]/15 bg-[#E9EFEA] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-sm text-[#153534]"
    >
      <div className="flex items-start gap-3 max-w-2xl">
        <span
          className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#153534] text-xs font-bold text-[#FAF7F1]"
          aria-hidden="true"
        >
          R
        </span>
        <p className="leading-relaxed">
          <strong className="font-semibold">Social Impact &amp; Open Access: </strong>
          {copyByContext[context]}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold shrink-0">
        <Link to="/resources" className="text-[#153534] underline hover:text-[#B54E33]">
          Free Resources
        </Link>
        <span aria-hidden="true" className="text-[#4E5653]">·</span>
        <Link to="/resources#crisis" className="text-[#B54E33] underline hover:text-[#153534]">
          24/7 UK Crisis Support
        </Link>
      </div>
    </aside>
  );
}
