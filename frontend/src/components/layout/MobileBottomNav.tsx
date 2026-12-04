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
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[480px] -translate-x-1/2 items-center justify-around border-t border-[#E3E6EC] bg-white/95 py-2 backdrop-blur-md">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.label}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                isActive
                  ? item.urgent
                    ? 'text-[#E42527]'
                    : 'text-[#056CB8]'
                  : item.urgent
                    ? 'text-[#E42527]/80 hover:text-[#E42527]'
                    : 'text-[#5C626E] hover:text-[#010101]'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
