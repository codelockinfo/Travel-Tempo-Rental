import { DesktopNavigation } from './DesktopNavigation';
import { MobileHeader } from './MobileHeader';

export function Header({ mobileMode = 'home', title = '', dark = false, showBack = true, rightAction = null }) {
  return (
    <>
      <DesktopNavigation />
      <MobileHeader
        mode={mobileMode}
        title={title}
        dark={dark}
        showBack={showBack}
        rightAction={rightAction}
      />
    </>
  );
}
