import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { env } from '@/config/env';
import type { ProviderCard } from '@/types/api';

// Fix default Leaflet marker icon paths in Vite builds
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface ProviderMapProps {
  providers: ProviderCard[];
  center?: [number, number];
  zoom?: number;
  heightClass?: string;
}

export function ProviderMap({
  providers,
  center = [11.2995, 76.9355], // Mettupalayam default
  zoom = 11,
  heightClass = 'h-[420px]',
}: ProviderMapProps) {
  const mapCenter: [number, number] =
    providers.length > 0 && !center ? [providers[0].latitude, providers[0].longitude] : center;

  return (
    <div className={`overflow-hidden rounded-2xl border border-brand-border shadow-sm ${heightClass}`}>
      <MapContainer center={mapCenter} zoom={zoom} className="h-full w-full">
        <TileLayer attribution={env.mapAttribution} url={env.mapTileUrl} />
        {providers.map((p) => (
          <Marker key={p.id} position={[p.latitude, p.longitude]} icon={defaultIcon}>
            <Popup>
              <div className="min-w-[180px] space-y-1">
                <p className="font-semibold text-brand-navy">{p.business_name}</p>
                <p className="text-xs text-slate-600">{p.city}</p>
                {p.distance_km !== null && p.distance_km !== undefined && (
                  <p className="text-xs font-medium text-brand-blue">{p.distance_km} km away</p>
                )}
                <Link
                  to={`/providers/${p.id}`}
                  className="inline-block text-xs font-semibold text-brand-blue underline"
                >
                  View Details
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
