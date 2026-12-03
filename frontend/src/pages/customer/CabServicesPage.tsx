import { useQuery } from '@tanstack/react-query';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { ProviderCardSkeleton } from '@/components/ui/Skeleton';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { PaginatedResponse, ProviderCard as ProviderCardType } from '@/types/api';

export function CabServicesPage() {
  const { latitude, longitude } = useLocationStore();

  const { data, isLoading } = useQuery({
    queryKey: ['cabs', latitude, longitude],
    queryFn: async () => {
      const endpoint = latitude !== null && longitude !== null ? '/providers/nearby' : '/providers';
      const params: Record<string, any> = {
        category: 'cab-services',
        sort_by: latitude !== null ? 'distance' : 'rating',
        page_size: 12,
      };
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = 40;
      }
      const res = await apiClient.get<PaginatedResponse<ProviderCardType>>(endpoint, { params });
      return res.data;
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-brand-navy sm:text-3xl">
            Cab Services
          </h1>
          <p className="text-sm text-brand-muted">
            Connect directly with verified local and outstation cab providers. Discuss pickup,
            destination, and fare directly via Call or WhatsApp.
          </p>
        </div>
        <LocationPicker />
      </div>

      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <ProviderCardSkeleton key={n} />
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.items.map((p) => (
            <ProviderCard key={p.id} provider={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
          No cab providers found nearby.
        </div>
      )}
    </div>
  );
}
