import { Outlet } from 'react-router-dom';
import { PwaInstallPrompt } from '@/components/common/PwaInstallPrompt';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Navbar } from '@/components/layout/Navbar';

export function MainLayout() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F8F9FB] text-[#0F172A]">
      <Navbar />
      <main className="flex-1 pb-24 md:pb-0">
        <Outlet />
      </main>
      <PwaInstallPrompt />
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
