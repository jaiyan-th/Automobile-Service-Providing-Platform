import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Navbar } from '@/components/layout/Navbar';

export function MainLayout() {
  return (
    <div className="min-h-screen w-full bg-[#ECEEE6]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-[#F7F8F5] text-[#282828] shadow-rc-float sm:border-x sm:border-[#E3E3E3]">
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
