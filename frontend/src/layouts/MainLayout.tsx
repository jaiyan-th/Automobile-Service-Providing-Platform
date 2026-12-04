import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Navbar } from '@/components/layout/Navbar';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FB] text-[#333333]">
      <Navbar />
      <main className="flex-1 pb-16 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
