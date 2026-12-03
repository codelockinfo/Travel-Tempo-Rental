import { Header } from './Header';
import { BottomNav } from './BottomNav';

export function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      <Header />
      <main className="mx-auto max-w-md px-4 pb-24 pt-4">{children}</main>
      <BottomNav />
    </div>
  );
}
