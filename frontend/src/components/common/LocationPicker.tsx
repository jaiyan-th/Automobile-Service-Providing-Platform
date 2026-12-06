import { Compass, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useLocationStore } from '@/store/locationStore';

const TAMIL_NADU_PRESETS = [
  { label: 'Mettupalayam, TN', lat: 11.2995, lng: 76.9355 },
  { label: 'Coimbatore, TN', lat: 11.0168, lng: 76.9558 },
  { label: 'Ooty, TN', lat: 11.4102, lng: 76.695 },
  { label: 'Madurai, TN', lat: 9.9252, lng: 78.1198 },
  { label: 'Chennai, TN', lat: 13.0827, lng: 80.2707 },
];

export function LocationPicker({ onLocationSelected }: { onLocationSelected?: () => void }) {
  const { locationLabel, setLocation, setPermissionStatus } = useLocationStore();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setPermissionStatus('unavailable');
      setStatusMsg('Geolocation is not supported by your browser. Please select a city manually.');
      return;
    }

    setDetecting(true);
    setStatusMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDetecting(false);
        setLocation(
          pos.coords.latitude,
          pos.coords.longitude,
          `Current GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        );
        onLocationSelected?.();
      },
      (err) => {
        setDetecting(false);
        if (err.code === err.PERMISSION_DENIED) {
          setPermissionStatus('denied');
          setStatusMsg('Location permission denied. Select a city below to continue.');
        } else {
          setPermissionStatus('unavailable');
          setStatusMsg('Unable to detect GPS location. Select a city below.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseCurrentLocation}
          disabled={detecting}
        >
          <Compass className="h-4 w-4 text-[#056CB8]" />
          {detecting ? 'Detecting GPS...' : 'Use Current Location'}
        </Button>

        <div className="relative flex items-center">
          <MapPin className="pointer-events-none absolute left-2.5 h-4 w-4 text-[#5C626E]" />
          <select
            aria-label="Select destination city"
            value={locationLabel}
            onChange={(e) => {
              const preset = TAMIL_NADU_PRESETS.find((p) => p.label === e.target.value);
              if (preset) {
                setLocation(preset.lat, preset.lng, preset.label);
                setStatusMsg(null);
                onLocationSelected?.();
              }
            }}
            className="rounded-[6px] border border-[#D5DCE6] bg-[#F8F9FB] py-2 pl-8 pr-3 text-xs font-medium text-[#0F172A] focus:border-[#056CB8] focus:bg-white focus:outline-none"
          >
            <option value={locationLabel}>{locationLabel}</option>
            {TAMIL_NADU_PRESETS.filter((p) => p.label !== locationLabel).map((preset) => (
              <option key={preset.label} value={preset.label}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusMsg && <p className="text-xs text-[#056CB8]">{statusMsg}</p>}
    </div>
  );
}
