import { Link } from 'react-router-dom';

export function CheckoutCancelledPage() {
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-[#183B3A]/15 bg-white p-8 sm:p-10 text-center space-y-5 shadow-xs">
      <h1 className="font-serif text-3xl text-[#183B3A]">Checkout Cancelled</h1>
      <p className="text-sm text-[#343A38]/85 leading-relaxed">
        No payment was taken. Your basket items are still saved if you would like to try again.
      </p>
      <Link
        to="/cart"
        className="inline-block rounded-full bg-[#183B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#183B3A]/90"
      >
        Return to Basket
      </Link>
    </div>
  );
}
