import { Header } from './Header';
import { MobileBottomNavigation } from './MobileBottomNavigation';
import { Footer } from './Footer';
import { LocationPopup } from '../common/LocationPopup';
import { MerchantAuthPopup } from '../common/MerchantAuthPopup';
import { ReviewPopup } from '../common/ReviewPopup';

export function PageContainer({
  children,
  mobileMode = 'title',
  title = '',
  darkHeader = false,
  showBack = true,
  rightAction = null,
  hideMobileHeader = false,
  flushTop = false,
  topBanner = null,
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {!hideMobileHeader ? (
        <Header
          mobileMode={mobileMode}
          title={title}
          dark={darkHeader}
          showBack={showBack}
          rightAction={rightAction}
        />
      ) : (
        <div className="hidden lg:block">
          <Header mobileMode="title" title={title} />
        </div>
      )}

      {topBanner}

      <main
        className={`mx-auto w-full max-w-[var(--mobile-container-max-width)] flex-1 md:max-w-[var(--desktop-container-max-width)] md:px-6 md:pb-12 md:pt-6 ${
          flushTop
            ? 'px-0 pt-0 pb-safe-nav lg:px-6'
            : 'px-[var(--mobile-container-padding)] pt-[var(--mobile-container-padding)] pb-safe-nav'
        }`}
      >
        {children}
      </main>

      <Footer />
      <MobileBottomNavigation />
      <LocationPopup />
      <MerchantAuthPopup />
      <ReviewPopup />
    </div>
  );
}
