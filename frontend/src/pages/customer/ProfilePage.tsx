import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';
import { useAuthStore } from '@/store/authStore';

export function ProfilePage() {
  const { user, setUser, clearAuth } = useAuthStore();
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone_number || '');
  const [lang, setLang] = useState(user?.preferred_language || 'en');
  const [msg, setMsg] = useState<string | null>(null);

  const { data: myReviews } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: async () => (await apiClient.get<any[]>('/users/me/reviews')).data,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await apiClient.patch('/users/me', {
      full_name: fullName,
      phone_number: phone,
      preferred_language: lang,
    });
    setUser(res.data);
    i18n.changeLanguage(lang);
    setMsg('Profile updated successfully.');
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account?')) return;
    await apiClient.delete('/users/me');
    clearAuth();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-8">
      <h1 className="font-heading text-2xl font-bold text-brand-navy">My Profile</h1>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-brand-border bg-white p-6 space-y-4 shadow-sm"
      >
        {msg && (
          <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
            {msg}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-brand-border px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Mobile Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-brand-border px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Preferred Language</label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="rounded-xl border border-brand-border px-3 py-2 text-sm"
          >
            <option value="en">English</option>
            <option value="ta">தமிழ் (Tamil)</option>
          </select>
        </div>
        <Button type="submit">Save Changes</Button>
      </form>

      <div className="rounded-2xl border border-brand-border bg-white p-6 space-y-3">
        <h2 className="font-heading text-lg font-bold text-brand-navy">My Submitted Reviews</h2>
        {myReviews && myReviews.length > 0 ? (
          myReviews.map((r) => (
            <div key={r.id} className="border-b border-slate-100 pb-2 text-sm last:border-0">
              <p className="font-semibold text-brand-navy">
                {r.provider_name} — {r.rating}/5
              </p>
              <p className="text-brand-muted">{r.comment}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-brand-muted">No reviews submitted yet.</p>
        )}
      </div>

      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 flex items-center justify-between">
        <div>
          <h3 className="font-heading text-sm font-bold text-red-900">Delete Account</h3>
          <p className="text-xs text-red-700">
            Permanently remove your RoadConnect account and personal data.
          </p>
        </div>
        <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
          Delete Account
        </Button>
      </div>
    </div>
  );
}
