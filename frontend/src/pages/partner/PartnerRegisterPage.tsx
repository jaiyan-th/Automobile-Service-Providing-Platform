import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';

export function PartnerRegisterPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    business_name: '',
    business_description: '',
    contact_number: '',
    whatsapp_number: '',
    business_address: '',
    city: 'Mettupalayam',
    state: 'Tamil Nadu',
    postal_code: '641301',
    latitude: 11.2995,
    longitude: 76.9355,
    service_radius_km: 20,
    document_type: 'Business Registration / Trade License',
  });
  const [docFile, setDocFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await apiClient.post('/partner/profile', {
        business_name: form.business_name,
        business_description: form.business_description,
        contact_number: form.contact_number,
        whatsapp_number: form.whatsapp_number || form.contact_number,
        business_address: form.business_address,
        city: form.city,
        state: form.state,
        postal_code: form.postal_code,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        service_radius_km: Number(form.service_radius_km),
      });

      if (docFile) {
        const fd = new FormData();
        fd.append('document_type', form.document_type);
        fd.append('file', docFile);
        await apiClient.post('/partner/documents', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      navigate('/partner/dashboard');
    } catch (err: any) {
      setError(
        err?.response?.data?.error?.message ||
          'Unable to create provider profile. Please check all fields.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 shadow-zoho-card space-y-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
            Step {step} of 4 · Partner Onboarding
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-[#010101]">
            Register Your Business on RoadConnect
          </h1>
          <div className="mt-3 flex gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-[2px] ${s <= step ? 'bg-[#F0483E]' : 'bg-[#E3E6EC]'}`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-[4px] border border-[#FAC5C5] bg-[#FDECEC] p-3 text-xs font-medium text-[#E42527]">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#010101]">Business Information</h2>
            <input
              type="text"
              placeholder="Business Name (e.g., Kovai Auto Care)"
              value={form.business_name}
              onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={3}
              placeholder="Describe your rental fleet, cab coverage, or roadside repair expertise..."
              value={form.business_description}
              onChange={(e) => setForm({ ...form, business_description: e.target.value })}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#010101]">Contact & Location</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="tel"
                placeholder="Primary Phone (+91...)"
                value={form.contact_number}
                onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
              />
              <input
                type="tel"
                placeholder="WhatsApp Number (optional)"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="Full Business Address"
              value={form.business_address}
              onChange={(e) => setForm({ ...form, business_address: e.target.value })}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Postal Code"
                value={form.postal_code}
                onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#010101]">
              GPS Coordinates & Coverage Radius
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.latitude}
                  onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.longitude}
                  onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Service Radius (km)</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={form.service_radius_km}
                  onChange={(e) => setForm({ ...form, service_radius_km: Number(e.target.value) })}
                  className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#010101]">Verification Document</h2>
            <p className="text-xs text-[#5C626E]">
              New listings remain pending until an administrator reviews your business details and
              verification document.
            </p>
            <input
              type="text"
              value={form.document_type}
              onChange={(e) => setForm({ ...form, document_type: e.target.value })}
              className="w-full rounded-[4px] border border-[#D5DCE6] bg-[#F8F9FB] px-3.5 py-2.5 text-sm"
            />
            <input
              type="file"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-[#5C626E]"
            />
          </div>
        )}

        <div className="flex justify-between border-t border-[#E3E6EC] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={step <= 1}
            onClick={() => setStep((s) => s - 1)}
          >
            Back
          </Button>
          {step < 4 ? (
            <Button type="button" onClick={() => setStep((s) => s + 1)}>
              Continue
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit for Verification'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
