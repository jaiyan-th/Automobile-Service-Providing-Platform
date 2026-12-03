import { Compass, Home, ShieldAlert, Sparkles, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';

export function MobileBottomNav() {
  const { user } = useAuthStore();
  if (!user || user.role !== 'customer') return null;

  const items = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/roadside-assistance', label: 'Roadside', icon: ShieldAlert },
    { to: '/ai-assistant', label: 'AI Help', icon: Sparkles },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-brand-border bg-white/95 py-2 backdrop-blur-md lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1 text-[11px] font-medium ${
                isActive ? 'text-brand-blue' : 'text-brand-muted'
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
