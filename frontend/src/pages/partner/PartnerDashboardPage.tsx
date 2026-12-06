import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import type { ProviderDetail, ServiceCategory, VehicleItem } from '@/types/api';

export function PartnerDashboardPage() {
  const queryClient = useQueryClient();
  const [svcName, setSvcName] = useState('');
  const [catId, setCatId] = useState('');
  const [onSite, setOnSite] = useState(true);
  const [problemType, setProblemType] = useState('tyre_puncture');

  const [vehName, setVehName] = useState('');
  const [vehType, setVehType] = useState('suv');
  const [seats, setSeats] = useState(7);
  const [dailyPrice, setDailyPrice] = useState(2500);

  const profileQuery = useQuery({
    queryKey: ['partner-profile'],
    queryFn: async () => (await apiClient.get<ProviderDetail>('/partner/profile')).data,
    retry: false,
  });

  const analyticsQuery = useQuery({
    queryKey: ['partner-analytics'],
    queryFn: async () => (await apiClient.get<any>('/partner/analytics')).data,
    enabled: Boolean(profileQuery.data),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await apiClient.get<ServiceCategory[]>('/categories')).data,
  });

  const vehiclesQuery = useQuery({
    queryKey: ['partner-vehicles', profileQuery.data?.id],
    queryFn: async () =>
      (await apiClient.get<VehicleItem[]>(`/providers/${profileQuery.data!.id}/vehicles`)).data,
    enabled: Boolean(profileQuery.data?.id),
  });

  const availabilityMutation = useMutation({
    mutationFn: async (status: string) => {
      await apiClient.patch('/partner/availability', { availability_status: status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partner-profile'] });
    },
  });

  const addServiceMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/partner/services', {
        category_id: catId || categoriesQuery.data?.[0]?.id,
        service_name: svcName,
        problem_type: problemType || null,
        supports_on_site_service: onSite,
      });
    },
    onSuccess: () => {
      setSvcName('');
      queryClient.invalidateQueries({ queryKey: ['partner-profile'] });
    },
  });

  const addVehicleMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/partner/vehicles', {
        vehicle_name: vehName,
        vehicle_type: vehType,
        seating_capacity: seats,
        indicative_daily_price: dailyPrice,
      });
    },
    onSuccess: () => {
      setVehName('');
      queryClient.invalidateQueries({ queryKey: ['partner-vehicles', profileQuery.data?.id] });
    },
  });

  if (profileQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <h1 className="font-heading text-2xl font-bold text-[#010101]">
          Complete Your Business Onboarding
        </h1>
        <p className="text-sm text-[#5C626E]">
          You have not created your RoadConnect provider profile yet.
        </p>
        <Link to="/partner/register">
          <Button>Start Partner Registration</Button>
        </Link>
      </div>
    );
  }

  const profile = profileQuery.data;
  if (!profile) {
    return <div className="mx-auto max-w-6xl px-4 py-12 text-sm">Loading dashboard...</div>;
  }

  return (
    <div className="mx-auto w-full space-y-8 px-4 py-8 sm:px-8 lg:px-14 lg:py-12 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E3E6EC] bg-white p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-[#010101]">
              {profile.business_name}
            </h1>
            <Badge
              variant={
                profile.verification_status === 'approved'
                  ? 'success'
                  : profile.verification_status === 'pending'
                    ? 'warning'
                    : 'danger'
              }
            >
              Verification: {profile.verification_status}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-[#5C626E]">
            {profile.business_address}, {profile.city}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#5C626E]">Availability:</span>
          {(['available', 'busy', 'unavailable'] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={profile.availability_status === st ? 'blue' : 'outline'}
              onClick={() => availabilityMutation.mutate(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Enquiry Analytics */}
      {analyticsQuery.data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C626E]">Profile Views</p>
            <p className="mt-1 font-heading text-3xl font-extrabold text-[#010101]">
              {analyticsQuery.data.profile_views}
            </p>
          </div>
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C626E]">Call Enquiries (Clicks)</p>
            <p className="mt-1 font-heading text-3xl font-extrabold text-[#056CB8]">
              {analyticsQuery.data.call_enquiries}
            </p>
          </div>
          <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
            <p className="text-xs font-medium text-[#5C626E]">WhatsApp Enquiries (Clicks)</p>
            <p className="mt-1 font-heading text-3xl font-extrabold text-[#089949]">
              {analyticsQuery.data.whatsapp_enquiries}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {/* Manage Services */}
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 space-y-4 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#010101]">Supported Services</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addServiceMutation.mutate();
            }}
            className="space-y-3 rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-4"
          >
            <input
              type="text"
              required
              value={svcName}
              onChange={(e) => setSvcName(e.target.value)}
              placeholder="Service name (e.g., On-site Tyre Puncture)"
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-white px-3 py-2 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <select
                value={catId || categoriesQuery.data?.[0]?.id || ''}
                onChange={(e) => setCatId(e.target.value)}
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-3 py-2 text-xs"
              >
                {categoriesQuery.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={problemType}
                onChange={(e) => setProblemType(e.target.value)}
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-3 py-2 text-xs"
              >
                <option value="">General Service</option>
                <option value="tyre_puncture">Tyre Puncture</option>
                <option value="battery_failure">Battery Failure</option>
                <option value="engine_breakdown">Engine Breakdown</option>
                <option value="starting_issue">Starting Issue</option>
                <option value="towing">Towing</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input type="checkbox" checked={onSite} onChange={(e) => setOnSite(e.target.checked)} />
              Supports on-site roadside repair
            </label>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          </form>

          <div className="space-y-2">
            {profile.services.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-[4px] border border-[#E3E6EC] p-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#010101]">{s.service_name}</p>
                  <p className="text-xs text-[#5C626E]">
                    {s.supports_on_site_service ? 'On-site supported' : 'Workshop / Agency'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    apiClient
                      .delete(`/partner/services/${s.id}`)
                      .then(() => queryClient.invalidateQueries({ queryKey: ['partner-profile'] }))
                  }
                  className="text-[#E42527] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Manage Vehicles */}
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-6 space-y-4 shadow-sm">
          <h2 className="font-heading text-lg font-bold text-[#010101]">Rental / Cab Fleet</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addVehicleMutation.mutate();
            }}
            className="space-y-3 rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-4"
          >
            <input
              type="text"
              required
              value={vehName}
              onChange={(e) => setVehName(e.target.value)}
              placeholder="Vehicle name (e.g., Toyota Innova Crysta)"
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-white px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={vehType}
                onChange={(e) => setVehType(e.target.value)}
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-2 py-2 text-xs"
              >
                <option value="hatchback">Hatchback</option>
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
                <option value="mpv">MPV</option>
                <option value="tempo_traveller">Tempo Traveller</option>
                <option value="cab">Cab</option>
              </select>
              <input
                type="number"
                min={1}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                placeholder="Seats"
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-2 py-2 text-xs"
              />
              <input
                type="number"
                min={0}
                value={dailyPrice}
                onChange={(e) => setDailyPrice(Number(e.target.value))}
                placeholder="₹/day"
                className="rounded-[4px] border border-[#D5DCE6] bg-white px-2 py-2 text-xs"
              />
            </div>
            <Button type="submit" size="sm">
              <Plus className="h-4 w-4" /> Add Vehicle
            </Button>
          </form>

          <div className="space-y-2">
            {vehiclesQuery.data?.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between rounded-[4px] border border-[#E3E6EC] p-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#010101]">{v.vehicle_name}</p>
                  <p className="text-xs text-[#5C626E]">
                    {v.seating_capacity} Seats · ₹{v.indicative_daily_price || '—'}/day
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    apiClient
                      .delete(`/partner/vehicles/${v.id}`)
                      .then(() =>
                        queryClient.invalidateQueries({
                          queryKey: ['partner-vehicles', profile.id],
                        }),
                      )
                  }
                  className="text-[#E42527] hover:text-[#B91C1C]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
