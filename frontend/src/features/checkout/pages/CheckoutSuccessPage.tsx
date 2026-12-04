import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../cart/cartStore';

export function CheckoutSuccessPage() {
  const clearCart = useCartStore((s) => s.clearCart);

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-[#153534]/15 bg-white p-8 sm:p-10 text-center space-y-5 shadow-xs">
      <span className="inline-block rounded-full bg-[#E9EFEA] px-3.5 py-1 text-xs font-semibold text-[#153534]">
        Order Received
      </span>
      <h1 className="font-serif text-3xl text-[#153534]">Thank you for your order</h1>
      <p className="text-sm text-[#4E5653] leading-relaxed">
        Your payment gateway has redirected you back to Retrovital. Your e-book downloads and
        membership access activate automatically as soon as our backend verifies the payment
        webhook event.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          to="/account"
          className="rounded-full bg-[#153534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#153534]/90"
        >
          Go to My Account
        </Link>
        <Link
          to="/member-area"
          className="rounded-full border border-[#153534]/25 px-5 py-2.5 text-sm font-semibold text-[#153534] hover:bg-[#F7F9F8]"
        >
          Open Member Library
        </Link>
      </div>
    </div>
  );
}
