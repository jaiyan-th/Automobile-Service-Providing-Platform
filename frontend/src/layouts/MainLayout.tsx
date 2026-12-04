import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Navbar } from '@/components/layout/Navbar';

export function MainLayout() {
  return (
    <div className="min-h-screen w-full bg-[#E9EDF4]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-[#F8F9FB] text-[#333333] shadow-2xl sm:border-x sm:border-[#D5DCE6]">
        <Navbar />
        <main className="flex-1 pb-24">
          <Outlet />
        </main>
        <Footer />
        <MobileBottomNav />
      </div>
    </div>
  );
}
