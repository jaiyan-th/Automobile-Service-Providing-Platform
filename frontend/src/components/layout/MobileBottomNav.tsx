import { Compass, Home, ShieldAlert, Sparkles, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export function MobileBottomNav() {
  const { user } = useAuthStore();

  const accountPath = user
    ? user.role === 'admin'
      ? '/admin/dashboard'
      : user.role === 'provider'
        ? '/partner/dashboard'
        : '/dashboard'
    : '/signin';

  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/roadside-assistance', label: 'Roadside', icon: ShieldAlert, urgent: true },
    { to: '/ai-assistant', label: 'AI Help', icon: Sparkles },
    { to: accountPath, label: user ? 'Account' : 'Sign In', icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#E3E6EC] bg-white/95 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] backdrop-blur-md md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-[8px] px-3 py-1 font-poppins text-[10px] font-medium transition-colors ${
                isActive
                  ? item.urgent
                    ? 'bg-[#FDECEC] text-[#E42527] font-semibold'
                    : 'bg-[#EBF5FF] text-[#056CB8] font-semibold'
                  : item.urgent
                    ? 'text-[#E42527] hover:bg-[#FDECEC]/60'
                    : 'text-[#64748B] hover:text-[#0F172A]'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
