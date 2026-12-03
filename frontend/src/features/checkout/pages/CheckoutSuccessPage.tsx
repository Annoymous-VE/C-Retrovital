import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../cart/cartStore';

export function CheckoutSuccessPage() {
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-[#183B3A]/15 bg-white p-8 sm:p-10 text-center space-y-5 shadow-xs">
      <span className="inline-block rounded-full bg-[#183B3A]/10 px-3.5 py-1 text-xs font-semibold text-[#183B3A]">
        Order Received
      </span>
      <h1 className="font-serif text-3xl text-[#183B3A]">Thank you for your order</h1>
      <p className="text-sm text-[#343A38]/85 leading-relaxed">
        Stripe has redirected you back to Retrovital. Your e-book downloads and membership access
        are activated as soon as our backend receives and verifies the Stripe webhook event.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          to="/account"
          className="rounded-full bg-[#183B3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#183B3A]/90"
        >
          Go to My Account
        </Link>
        <Link
          to="/member-area"
          className="rounded-full border border-[#183B3A]/25 px-5 py-2.5 text-sm font-semibold text-[#183B3A] hover:bg-[#F5F0E6]"
        >
          Member Area
        </Link>
      </div>
    </div>
  );
}
