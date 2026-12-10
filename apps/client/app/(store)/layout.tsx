import { StoreFooter, StoreHeader } from '@/components/store/store-shell';
import { StoreTabs } from '@/components/store/store-tabs';
import { ToastProvider } from '@/components/ui/toast';
import { CartProvider } from '@/lib/cart/cart-context';
import { WishlistProvider } from '@/lib/wishlist/wishlist-context';

// Every customer-facing page shares this frame (plus the cart and wishlist state).
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <CartProvider>
        <WishlistProvider>
          <div className="store flex min-h-screen flex-col">
            <StoreHeader />
            <main className="flex-1 pb-24 md:pb-0">{children}</main>
            <StoreFooter />
            <StoreTabs />
          </div>
        </WishlistProvider>
      </CartProvider>
    </ToastProvider>
  );
}
