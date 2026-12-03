import { Header } from './Header';
import { MobileBottomNavigation } from './MobileBottomNavigation';
import { Footer } from './Footer';
import { LocationPopup } from '../common/LocationPopup';
import { MerchantAuthPopup } from '../common/MerchantAuthPopup';

export function PageContainer({
  children,
  mobileMode = 'title',
  title = '',
  darkHeader = false,
  showBack = true,
  rightAction = null,
  hideMobileHeader = false,
  flushTop = false,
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

      <main
        className={`mx-auto w-full max-w-[480px] flex-1 md:max-w-[1240px] md:px-5 md:pb-12 md:pt-6 ${
          flushTop
            ? 'px-0 pt-0 pb-safe-nav lg:px-5'
            : 'px-[var(--mobile-container-padding)] pt-[var(--mobile-container-padding)] pb-safe-nav'
        }`}
      >
        {children}
      </main>

      <Footer />
      <MobileBottomNavigation />
      <LocationPopup />
      <MerchantAuthPopup />
    </div>
  );
}
