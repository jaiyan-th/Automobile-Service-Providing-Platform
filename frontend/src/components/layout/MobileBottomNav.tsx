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
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[480px] -translate-x-1/2 items-center justify-around border-t border-[#18181B] bg-[#09090B]/95 py-2 backdrop-blur-md">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 font-poppins text-[10px] font-medium transition-colors ${
                isActive
                  ? item.urgent
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-[#E7FE54] text-[#171717] font-semibold'
                  : item.urgent
                    ? 'text-red-400 hover:text-red-300'
                    : 'text-[#A5A5A5] hover:text-white'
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
