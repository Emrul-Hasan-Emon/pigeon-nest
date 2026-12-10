'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext } from 'react';
import { SellerSidebar } from './seller-sidebar';
import { SellerTopbar } from './seller-topbar';
import { HelpTopicStrip, MobileTabBar } from './seller-mobile';
import { MobileTables } from './mobile-tables';

// True while the page sits inside the portal's persistent chrome (see SellerChrome).
const InChromeContext = createContext(false);
export const useInSellerChrome = () => useContext(InChromeContext);

// Pages that are shown on their own, without the menu: signing in and registering.
const BARE = ['/seller/login', '/seller/register'];

/**
 * The seller portal's sidebar and top bar, kept in the layout so they stay mounted while you move between pages.
 * Only the page content changes: no flash, and the menu does not reload its counts.
 */
export function SellerChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (BARE.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return <>{children}</>;
  return (
    <InChromeContext.Provider value>
      <div className="min-h-screen bg-background">
        <SellerSidebar />
        <SellerTopbar />
        <main className="seller-main min-h-screen pb-24 pt-14 md:ml-56 md:pb-0 md:pt-16">
          <div className="px-4 pt-3 empty:hidden md:hidden">
            <HelpTopicStrip />
          </div>
          {children}
        </main>
        <MobileTabBar />
        <MobileTables />
      </div>
    </InChromeContext.Provider>
  );
}
