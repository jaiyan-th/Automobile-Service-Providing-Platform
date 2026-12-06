import { useQuery } from '@tanstack/react-query';
import { Car, CheckCircle2, MessageCircle, Phone, Users } from 'lucide-react';
import { useState } from 'react';
import { LocationPicker } from '@/components/common/LocationPicker';
import { Badge } from '@/components/ui/Badge';
import { apiClient } from '@/services/apiClient';
import { useLocationStore } from '@/store/locationStore';
import type { VehicleItem } from '@/types/api';
import { buildRentalEnquiryMessage, buildTelLink, buildWhatsAppLink } from '@/utils/contact';

export function CarRentalPage() {
  const { latitude, longitude } = useLocationStore();
  const [vehicleType, setVehicleType] = useState('');
  const [rentalType, setRentalType] = useState('');
  const [minSeating, setMinSeating] = useState('');

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ['vehicles', vehicleType, rentalType, minSeating, latitude, longitude],
    queryFn: async () => {
      const params: Record<string, any> = {};
      if (vehicleType) params.vehicle_type = vehicleType;
      if (rentalType) params.rental_type = rentalType;
      if (minSeating) params.min_seating = Number(minSeating);
      if (latitude !== null && longitude !== null) {
        params.lat = latitude;
        params.lng = longitude;
        params.radius_km = 50;
      }
      const res = await apiClient.get<VehicleItem[]>('/vehicles', { params });
      return res.data;
    },
  });

  return (
    <div className="mx-auto w-full space-y-8 px-4 py-8 sm:px-8 lg:px-14 lg:py-12 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E6EC] pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
            Fleet Discovery
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#010101] sm:text-3xl">
            Car Rentals
          </h1>
          <p className="mt-1 text-sm text-[#5C626E]">
            Self-drive and chauffeur-driven vehicles from verified local agencies. Indicative prices
            only — confirm availability directly with the agency.
          </p>
        </div>
        <LocationPicker />
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-[6px] border border-[#E3E6EC] bg-white p-4 shadow-sm md:grid-cols-3">
        <select
          aria-label="Vehicle type"
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
          className="rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2.5 text-sm text-[#010101]"
        >
          <option value="">All Vehicle Types</option>
          <option value="hatchback">Hatchback</option>
          <option value="sedan">Sedan</option>
          <option value="suv">SUV</option>
          <option value="mpv">MPV (7-Seater)</option>
          <option value="tempo_traveller">Tempo Traveller</option>
        </select>

        <select
          aria-label="Rental type"
          value={rentalType}
          onChange={(e) => setRentalType(e.target.value)}
          className="rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2.5 text-sm text-[#010101]"
        >
          <option value="">Self-Drive or Chauffeur</option>
          <option value="self_drive">Self-Drive</option>
          <option value="chauffeur_driven">Chauffeur-Driven</option>
        </select>

        <select
          aria-label="Minimum seating"
          value={minSeating}
          onChange={(e) => setMinSeating(e.target.value)}
          className="rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2.5 text-sm text-[#010101]"
        >
          <option value="">Any Seating Capacity</option>
          <option value="4">4+ Seats</option>
          <option value="7">7+ Seats</option>
          <option value="12">12+ Seats</option>
        </select>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5C626E]">Loading vehicles...</p>
      ) : vehicles && vehicles.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm transition hover:border-[#056CB8] hover:shadow-zoho-card"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#010101]">
                      {v.vehicle_name}
                    </h3>
                    <p className="text-xs text-[#5C626E]">
                      {v.provider_name} · {v.provider_city}
                      {v.distance_km !== null && v.distance_km !== undefined
                        ? ` · ${v.distance_km} km away`
                        : ''}
                    </p>
                  </div>
                  <Badge variant="info">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </Badge>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 text-xs">
                  <Badge>
                    <Car className="h-3 w-3" />
                    {v.vehicle_type.replace('_', ' ')}
                  </Badge>
                  <Badge>
                    <Users className="h-3 w-3" />
                    {v.seating_capacity} Seats
                  </Badge>
                  <Badge>{v.transmission_type}</Badge>
                  <Badge variant="teal">{v.rental_type.replace('_', ' ')}</Badge>
                </div>

                <div className="mt-4 rounded-[4px] border border-[#E3E6EC] bg-[#F8F9FB] p-3 text-xs">
                  {v.indicative_daily_price ? (
                    <p className="font-semibold text-[#010101]">
                      Indicative: ₹{v.indicative_daily_price}/day
                      {v.indicative_hourly_price ? ` · ₹${v.indicative_hourly_price}/hr` : ''}
                    </p>
                  ) : (
                    <p className="text-[#5C626E]">Contact provider for indicative pricing</p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                {v.provider_contact_number && (
                  <a
                    href={buildTelLink(v.provider_contact_number)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#056CB8] px-3 py-2 text-xs font-semibold text-white hover:bg-[#045796]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                )}
                {(v.provider_whatsapp_number || v.provider_contact_number) && (
                  <a
                    href={buildWhatsAppLink(
                      (v.provider_whatsapp_number || v.provider_contact_number)!,
                      buildRentalEnquiryMessage(v.vehicle_name),
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-[#089949] px-3 py-2 text-xs font-semibold text-white hover:bg-[#077F3D]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 text-center text-sm text-[#5C626E]">
          No rental vehicles matched your filters.
        </div>
      )}
    </div>
  );
}
