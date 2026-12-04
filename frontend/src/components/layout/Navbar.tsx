import {
  Car,
  Compass,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  ShieldAlert,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';
import { useLocationStore } from '@/store/locationStore';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const { locationLabel } = useLocationStore();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // ignore
    }
    clearAuth();
    setDrawerOpen(false);
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/admin/dashboard'
      : user?.role === 'provider'
        ? '/partner/dashboard'
        : '/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E6EC] bg-white">
      <div className="flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="rounded-[4px] p-1.5 text-[#010101] hover:bg-[#F3F5F9]"
            aria-label="Open App Menu"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link to="/" onClick={() => setDrawerOpen(false)}>
            <BrandLogo />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={user ? '/explore' : '/signup'}
            className="hidden max-w-[130px] items-center gap-1 truncate rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] px-2 py-1 text-[11px] font-medium text-[#333333] xs:inline-flex"
            title={locationLabel}
          >
            <MapPin className="h-3 w-3 shrink-0 text-[#056CB8]" />
            <span className="truncate">{locationLabel.split(',')[0]}</span>
          </Link>

          {user ? (
            <Link
              to={dashboardPath}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-2.5 py-1.5 text-xs font-semibold text-[#010101] hover:border-[#056CB8]"
            >
              <User className="h-3.5 w-3.5 text-[#056CB8]" />
              <span className="max-w-[72px] truncate">{user.full_name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/signin"
              className="rounded-[3px] bg-[#F0483E] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-zoho-red hover:bg-[#D93B32]"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile App Slide-down Drawer */}
      {drawerOpen && (
        <div className="border-t border-[#E3E6EC] bg-white px-4 py-4 shadow-lg">
          <div className="mb-3 flex items-center gap-1.5 rounded-[4px] bg-[#F3F5F9] px-3 py-2 text-xs text-[#5C626E]">
            <MapPin className="h-3.5 w-3.5 text-[#056CB8]" />
            <span className="truncate font-medium text-[#010101]">{locationLabel}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <Link
              to="/explore"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#E3E6EC] p-2.5 text-[#010101] hover:border-[#056CB8]"
            >
              <Compass className="h-4 w-4 text-[#056CB8]" />
              Explore
            </Link>
            <Link
              to="/rentals"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#E3E6EC] p-2.5 text-[#010101] hover:border-[#056CB8]"
            >
              <Car className="h-4 w-4 text-[#056CB8]" />
              Car Rentals
            </Link>
            <Link
              to="/cabs"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#E3E6EC] p-2.5 text-[#010101] hover:border-[#089949]"
            >
              <Navigation className="h-4 w-4 text-[#089949]" />
              Cab Services
            </Link>
            <Link
              to="/roadside-assistance"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-2.5 text-[#E42527]"
            >
              <ShieldAlert className="h-4 w-4" />
              Roadside Help
            </Link>
            <Link
              to="/continue-journey"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#E3E6EC] p-2.5 text-[#010101]"
            >
              <Wrench className="h-4 w-4 text-[#854D0E]" />
              Continue Trip
            </Link>
            <Link
              to="/ai-assistant"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-[4px] border border-[#E3E6EC] p-2.5 text-[#056CB8]"
            >
              <Sparkles className="h-4 w-4" />
              RoadConnect AI
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#E3E6EC] pt-3">
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setDrawerOpen(false)}
                  className="text-xs font-bold text-[#056CB8]"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#E42527]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/signin"
                  onClick={() => setDrawerOpen(false)}
                  className="text-xs font-semibold text-[#333333]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-[3px] bg-[#F0483E] px-3 py-1.5 text-xs font-bold text-white"
                >
                  Sign Up to Explore
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
