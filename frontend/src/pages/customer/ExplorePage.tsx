import { useQuery } from '@tanstack/react-query';
import { List, Map as MapIcon, Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocationPicker } from '@/components/common/LocationPicker';
import { ProviderCard } from '@/components/common/ProviderCard';
import { ProviderMap } from '@/components/maps/ProviderMap';
import { Button } from '@/components/ui/Button';
import { ProviderCardSkeleton } from '@/components/ui/Skeleton';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { PaginatedResponse, ProviderCard as ProviderCardType } from '@/types/api';

export function ExplorePage() {
  const [searchParams] = useSearchParams();
  const { latitude, longitude } = useLocationStore();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [radiusKm, setRadiusKm] = useState(25);
  const [minRating, setMinRating] = useState<string>('');
  const [availability, setAvailability] = useState<string>('');
  const [onSiteOnly, setOnSiteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'availability'>(
    latitude !== null ? 'distance' : 'rating',
  );
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      'providers',
      q,
      category,
      latitude,
      longitude,
      radiusKm,
      minRating,
      availability,
      onSiteOnly,
      sortBy,
      page,
    ],
    queryFn: async () => {
      const endpoint = latitude !== null && longitude !== null ? '/providers/nearby' : '/providers';
      const params: Record<string, any> = {
        page,
        page_size: 12,
        sort_by: latitude !== null ? sortBy : sortBy === 'distance' ? 'rating' : sortBy,
      };
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = radiusKm;
      }
      if (q.trim()) params.q = q.trim();
      if (category) params.category = category;
      if (minRating) params.min_rating = Number(minRating);
      if (availability) params.availability = availability;
      if (onSiteOnly) params.on_site_only = true;

      const res = await apiClient.get<PaginatedResponse<ProviderCardType>>(endpoint, { params });
      return res.data;
    },
  });

  return (
    <div className="mx-auto w-full space-y-8 px-4 py-8 sm:px-8 lg:px-14 lg:py-12 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E6EC] pb-4">
        <div>
          <p className="eyebrow text-[#056CB8]">Service Directory</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#010101] sm:text-3xl">
            Explore Services
          </h1>
          <p className="mt-1 text-xs text-[#5C626E] sm:text-sm">
            Discover verified car rentals, cab services, and mechanics near your route.
          </p>
        </div>
        <LocationPicker />
      </div>

      {/* Zoho-style Filters Bar */}
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-4 shadow-sm space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#5C626E]" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search business, city, or service..."
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] py-2.5 pl-9 pr-3 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="car-rentals">Car Rentals</option>
              <option value="cab-services">Cab Services</option>
              <option value="roadside-assistance">Roadside Assistance</option>
              <option value="repair-shops">Automobile Repair Shops</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Search radius"
              value={radiusKm}
              onChange={(e) => {
                setRadiusKm(Number(e.target.value));
                setPage(1);
              }}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2.5 text-sm text-[#010101] focus:border-[#056CB8] focus:bg-white focus:outline-none"
            >
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
              <option value={25}>Within 25 km</option>
              <option value={50}>Within 50 km</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 md:col-span-2">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-[4px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#010101] text-white'
                  : 'border border-[#D5DCE6] bg-white text-[#333333] hover:border-[#056CB8]'
              }`}
            >
              <List className="h-4 w-4" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-[4px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                viewMode === 'map'
                  ? 'bg-[#010101] text-white'
                  : 'border border-[#D5DCE6] bg-white text-[#333333] hover:border-[#056CB8]'
              }`}
            >
              <MapIcon className="h-4 w-4" />
              Map
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#E3E6EC] pt-3 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#5C626E]">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters:
          </span>
          <select
            aria-label="Availability filter"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-2.5 py-1.5 text-[#010101]"
          >
            <option value="">Any Availability</option>
            <option value="available">Available Now</option>
            <option value="busy">Busy</option>
          </select>

          <select
            aria-label="Minimum rating"
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-2.5 py-1.5 text-[#010101]"
          >
            <option value="">Any Rating</option>
            <option value="4">4.0+ Stars</option>
            <option value="3">3.0+ Stars</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-2.5 py-1.5 font-medium text-[#010101]">
            <input
              type="checkbox"
              checked={onSiteOnly}
              onChange={(e) => setOnSiteOnly(e.target.checked)}
            />
            On-site repair supported
          </label>

          <select
            aria-label="Sort by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="ml-auto rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-2.5 py-1.5 font-medium text-[#010101]"
          >
            <option value="distance">Sort: Nearest</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="availability">Sort: Available First</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <ProviderCardSkeleton key={n} />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-[6px] border border-[#FAC5C5] bg-[#FDECEC] p-6 text-center text-sm text-[#E42527]">
          Unable to load providers.{' '}
          <button type="button" onClick={() => refetch()} className="font-semibold underline">
            Retry
          </button>
        </div>
      ) : data && data.items.length === 0 ? (
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-10 text-center">
          <p className="font-heading text-lg font-bold text-[#010101]">No providers found</p>
          <p className="mt-1 text-sm text-[#5C626E]">
            Try increasing your search radius or clearing some filters.
          </p>
        </div>
      ) : data ? (
        viewMode === 'map' ? (
          <ProviderMap
            providers={data.items}
            center={latitude !== null && longitude !== null ? [latitude, longitude] : undefined}
            heightClass="h-[520px]"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>

            {data.total_pages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span className="text-xs font-medium text-[#5C626E]">
                  Page {data.page} of {data.total_pages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )
      ) : null}
    </div>
  );
}
