import { useEffect, useRef, useState } from 'react';
import { PageFlip } from 'page-flip';

export interface BookFlipPreviewProps {
  title: string;
  topic: string;
  shortDescription: string;
  description: string;
  priceLabel?: string;
  isEarlyAccess?: boolean;
}

const TOPIC_COVER_BG: Record<string, string> = {
  'Mental Health': 'linear-gradient(150deg, #153534 0%, #0D2221 100%)',
  Education: 'linear-gradient(150deg, #B54E33 0%, #7A2F1B 100%)',
  Community: 'linear-gradient(150deg, #222927 0%, #111817 100%)',
};

function buildPageElement(html: string, isHard = false): HTMLDivElement {
  const el = document.createElement('div');
  if (isHard) {
    el.setAttribute('data-density', 'hard');
  }
  el.className = 'w-full h-full overflow-hidden select-none';
  el.innerHTML = html;
  return el;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Interactive STPageFlip (page-flip) book preview.
 * Clicking or dragging any page or corner triggers realistic paper-curl turning.
 */
export function BookFlipPreview({
  title,
  topic,
  shortDescription,
  description,
  priceLabel = '£1.99',
  isEarlyAccess = false,
}: BookFlipPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const flipInstanceRef = useRef<PageFlip | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(6);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Mount PageFlip inside a dedicated child node so destroy() never conflicts with React DOM
    const host = document.createElement('div');
    container.innerHTML = '';
    container.appendChild(host);

    const safeTitle = escapeHtml(title);
    const safeTopic = escapeHtml(topic);
    const safeShort = escapeHtml(shortDescription);
    const safeDesc = escapeHtml(description);
    const safePrice = escapeHtml(priceLabel);
    const coverBg = TOPIC_COVER_BG[topic] || TOPIC_COVER_BG['Mental Health'];

    const pageNodes: HTMLElement[] = [
      // Page 1: Hard Front Cover
      buildPageElement(
        `<div style="background:${coverBg};color:#FAF7F1;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;position:relative;box-sizing:border-box;">
          <div style="position:absolute;top:0;bottom:0;left:0;width:10px;background:rgba(0,0,0,0.28);"></div>
          <div style="padding-left:10px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:10px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#D6B979;">${safeTopic}</span>
            <span style="font-size:10px;font-weight:700;padding:3px 9px;border-radius:999px;background:#B54E33;color:#fff;">${safePrice}</span>
          </div>
          <div style="padding-left:10px;">
            <div style="width:36px;height:3px;background:#D6B979;margin-bottom:12px;"></div>
            <h3 style="font-family:Georgia,serif;font-size:21px;line-height:1.22;margin:0;color:#FAF7F1;">${safeTitle}</h3>
            <p style="margin-top:10px;font-size:11px;line-height:1.45;color:rgba(250,247,241,0.82);">${safeShort}</p>
          </div>
          <div style="padding-left:10px;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:rgba(250,247,241,0.75);border-top:1px solid rgba(255,255,255,0.14);padding-top:10px;">
            <span>RETROVITAL UK</span>
            <span style="color:#D6B979;font-weight:600;">Click corner to open →</span>
          </div>
        </div>`,
        true,
      ),

      // Page 2: Inside Title & CIC Mission
      buildPageElement(
        `<div style="background:#FDFCF9;color:#222927;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid #E5E7EB;box-sizing:border-box;">
          <div>
            <p style="font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#B54E33;margin:0;">Sample Inside Preview</p>
            <h4 style="font-family:Georgia,serif;font-size:17px;color:#153534;margin:8px 0 6px;">${safeTitle}</h4>
            <p style="font-size:11px;color:#4E5653;line-height:1.5;margin:0;">Published by Retrovital (Prospective UK CIC) for accessible youth wellbeing, education, and community support.</p>
          </div>
          <div style="background:#E9EFEA;border-radius:10px;padding:12px;">
            <p style="font-size:10px;font-weight:700;color:#153534;margin:0 0 4px;">EDITION DETAILS</p>
            <p style="font-size:11px;color:#222927;margin:0;line-height:1.45;">Topic: ${safeTopic}<br/>Format: Instant Digital Guide<br/>Access: Immediate download in My Account</p>
          </div>
          <div style="font-size:10px;color:#4E5653;text-align:right;">Page 1</div>
        </div>`,
      ),

      // Page 3: Opening Excerpt
      buildPageElement(
        `<div style="background:#FFFFFF;color:#222927;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid #E5E7EB;box-sizing:border-box;">
          <div>
            <p style="font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#153534;margin:0 0 10px;">Overview &amp; Excerpt</p>
            <p style="font-family:Georgia,serif;font-size:12.5px;line-height:1.65;color:#222927;margin:0;">${safeDesc}</p>
          </div>
          <div style="border-top:1px solid #ECECEC;padding-top:8px;display:flex;justify-content:space-between;font-size:10px;color:#4E5653;">
            <span>Retrovital Publishing</span>
            <span>Page 2</span>
          </div>
        </div>`,
      ),

      // Page 4: Practical Framework Sample
      buildPageElement(
        `<div style="background:#FDFCF9;color:#222927;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid #E5E7EB;box-sizing:border-box;">
          <div>
            <p style="font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#B54E33;margin:0 0 10px;">Inside This Guide</p>
            <ul style="padding-left:16px;margin:0;font-size:11.5px;line-height:1.65;color:#222927;">
              <li>Clear, jargon-free tools designed for real daily routines.</li>
              <li>Structured reflection prompts &amp; bite-sized action checklists.</li>
              <li>Built for calm mobile and offline reading without clutter.</li>
            </ul>
          </div>
          <div style="background:#F7F9F8;border:1px solid rgba(21,53,52,0.12);border-radius:10px;padding:10px;font-size:10.5px;color:#153534;">
            ${
              isEarlyAccess
                ? '<strong>Early Access Title:</strong> Available now for active £4.99/mo Retrovital Members.'
                : '<strong>Open Mission:</strong> Every £1.99 purchase helps keep free UK resources open to all.'
            }
          </div>
          <div style="font-size:10px;color:#4E5653;text-align:right;">Page 3</div>
        </div>`,
      ),

      // Page 5: Unlock Full Edition
      buildPageElement(
        `<div style="background:#FFFFFF;color:#222927;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;border:1px solid #E5E7EB;box-sizing:border-box;">
          <div>
            <p style="font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#153534;margin:0 0 8px;">Continue Reading</p>
            <h4 style="font-family:Georgia,serif;font-size:17px;color:#153534;margin:0 0 8px;">Ready for the complete guide?</h4>
            <p style="font-size:11.5px;line-height:1.55;color:#4E5653;margin:0;">Add this edition to your basket for ${safePrice} to unlock instant access after secure Stripe checkout.</p>
          </div>
          <div style="border-top:1px solid #ECECEC;padding-top:8px;display:flex;justify-content:space-between;font-size:10px;color:#4E5653;">
            <span>Preview End</span>
            <span>Page 4</span>
          </div>
        </div>`,
      ),

      // Page 6: Hard Back Cover
      buildPageElement(
        `<div style="background:#153534;color:#FAF7F1;height:100%;padding:24px;display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box;">
          <span style="font-size:10px;font-weight:700;letter-spacing:0.14em;color:#D6B979;text-transform:uppercase;">Retrovital UK</span>
          <div>
            <p style="font-family:Georgia,serif;font-size:16px;line-height:1.35;margin:0;color:#FAF7F1;">Knowledge, access, and community support—published with purpose.</p>
          </div>
          <span style="font-size:10px;color:rgba(250,247,241,0.72);">retrovital.org.uk (Demo)</span>
        </div>`,
        true,
      ),
    ];

    const pageFlip = new PageFlip(host, {
      width: 260,
      height: 350,
      size: 'stretch',
      minWidth: 210,
      maxWidth: 320,
      minHeight: 280,
      maxHeight: 420,
      maxShadowOpacity: 0.45,
      showCover: true,
      mobileScrollSupport: false,
      flippingTime: prefersReduced ? 150 : 750,
      useMouseEvents: true,
      showPageCorners: true,
      disableFlipByClick: false,
    });

    pageFlip.loadFromHTML(pageNodes);
    setTotalPages(pageFlip.getPageCount());
    setCurrentPage(pageFlip.getCurrentPageIndex());

    pageFlip.on('flip', (e) => {
      if (typeof e.data === 'number') {
        setCurrentPage(e.data);
      }
    });

    flipInstanceRef.current = pageFlip;

    return () => {
      flipInstanceRef.current = null;
      pageFlip.destroy();
    };
  }, [title, topic, shortDescription, description, priceLabel, isEarlyAccess]);

  return (
    <div className="rounded-3xl gradient-forest-rich border border-[#153534]/20 p-5 sm:p-6 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#FAF7F1]">
        <span className="font-semibold text-[#D6B979]">Interactive Page-Flip Preview</span>
        <span className="text-[#FAF7F1]/80">Click or drag any page corner</span>
      </div>

      {/* STPageFlip mount area */}
      <div className="flex justify-center overflow-hidden rounded-xl bg-black/20 p-2 sm:p-3">
        <div ref={containerRef} className="w-full max-w-[540px] cursor-pointer" />
      </div>

      {/* Accessible Page Controls */}
      <div className="glass-surface-dark rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#FAF7F1]">
        <button
          type="button"
          onClick={() => flipInstanceRef.current?.flipPrev('bottom')}
          disabled={currentPage <= 0}
          className="rounded-full border border-[#FAF7F1]/25 px-3 py-1 font-semibold hover:bg-white/10 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          ← Prev
        </button>
        <span className="tabular-nums font-medium" aria-live="polite">
          Page {currentPage + 1} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => flipInstanceRef.current?.flipNext('bottom')}
          disabled={currentPage >= totalPages - 1}
          className="rounded-full bg-[#B54E33] px-3 py-1 font-semibold text-white hover:bg-[#9D4129] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
