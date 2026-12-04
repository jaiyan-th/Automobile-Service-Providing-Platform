import { useQuery } from '@tanstack/react-query';
import { Bookmark, Car, Compass, Navigation, ShieldAlert, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';

export function DashboardPage() {
  const { user } = useAuthStore();

  const { data: savedProviders } = useQuery({
    queryKey: ['saved-providers'],
    queryFn: async () => {
      const res = await apiClient.get<any[]>('/users/me/saved-providers');
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-sm sm:p-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
            Customer Dashboard
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#010101] sm:text-3xl">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-[#5C626E]">
            Quickly find rentals, cabs, or on-site roadside assistance around your location.
          </p>
        </div>
        <div className="rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-3 text-[#333333]">
          <LocationPicker />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          {
            to: '/explore',
            label: 'Explore Services',
            icon: Compass,
            cls: 'bg-[#E0EDFD] text-[#056CB8]',
          },
          {
            to: '/rentals',
            label: 'Car Rentals',
            icon: Car,
            cls: 'bg-[#F3F5F9] text-[#010101]',
          },
          {
            to: '/cabs',
            label: 'Cab Services',
            icon: Navigation,
            cls: 'bg-[#E6F6EC] text-[#089949]',
          },
          {
            to: '/roadside-assistance',
            label: 'Roadside Help',
            icon: ShieldAlert,
            cls: 'bg-[#FDECEC] text-[#E42527]',
          },
          {
            to: '/ai-assistant',
            label: 'RoadConnect AI',
            icon: Sparkles,
            cls: 'bg-[#FFF8CC] text-[#854D0E]',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-[6px] border border-[#E3E6EC] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#056CB8] hover:shadow-zoho-card"
            >
              <div className={`rounded-[4px] p-2.5 ${item.cls}`}>
                <Icon className="h-5 w-5" />
              </div>
              <span className="font-heading text-sm font-bold text-[#010101]">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Saved Providers */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-[#010101]">
            <Bookmark className="h-5 w-5 text-[#056CB8]" />
            Saved Providers
          </h2>
          <Link to="/explore" className="text-xs font-semibold text-[#056CB8] hover:underline">
            Find More →
          </Link>
        </div>

        {savedProviders && savedProviders.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedProviders.map((sp) => (
              <Link
                key={sp.provider_id}
                to={`/providers/${sp.provider_id}`}
                className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm transition hover:border-[#056CB8]"
              >
                <h3 className="font-heading font-bold text-[#010101]">{sp.business_name}</h3>
                <p className="mt-1 text-xs text-[#5C626E]">
                  {sp.city}, {sp.state} · Status: {sp.availability_status}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 text-sm text-[#5C626E]">
            You haven't saved any providers yet. Bookmark providers you trust for quick access
            during trips.
          </div>
        )}
      </section>
    </div>
  );
}
