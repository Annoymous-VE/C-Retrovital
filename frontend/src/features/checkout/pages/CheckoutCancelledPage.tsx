import { Link } from 'react-router-dom';

export function CheckoutCancelledPage() {
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-[#153534]/15 bg-white p-8 sm:p-10 text-center space-y-5 shadow-xs">
      <h1 className="font-serif text-3xl text-[#153534]">Checkout Cancelled</h1>
      <p className="text-sm text-[#4E5653] leading-relaxed">
        No payment was taken. Your basket items remain saved if you would like to try again.
      </p>
      <Link
        to="/cart"
        className="inline-block rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90"
      >
        Return to Basket
      </Link>
    </div>
  );
}
