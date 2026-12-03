import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/services/apiClient';

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'verifications' | 'providers' | 'reviews' | 'audit'>(
    'overview',
  );

  const dashboardQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => (await apiClient.get<any>('/admin/dashboard')).data,
  });

  const verificationsQuery = useQuery({
    queryKey: ['admin-verifications'],
    queryFn: async () => (await apiClient.get<any[]>('/admin/verifications')).data,
  });

  const providersQuery = useQuery({
    queryKey: ['admin-providers'],
    queryFn: async () => (await apiClient.get<any[]>('/admin/providers')).data,
  });

  const reviewsQuery = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await apiClient.get<any[]>('/admin/reviews')).data,
  });

  const auditQuery = useQuery({
    queryKey: ['admin-audit'],
    queryFn: async () => (await apiClient.get<any[]>('/admin/audit-logs')).data,
  });

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['admin-verifications'] });
    queryClient.invalidateQueries({ queryKey: ['admin-providers'] });
    queryClient.invalidateQueries({ queryKey: ['admin-audit'] });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-brand-navy">
            <ShieldCheck className="h-6 w-6 text-brand-blue" />
            Administrator Console
          </h1>
          <p className="text-sm text-brand-muted">
            Verify local providers, moderate reviews, and monitor platform audit logs.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['overview', 'Overview'],
              ['verifications', 'Pending Verifications'],
              ['providers', 'All Providers'],
              ['reviews', 'Reviews'],
              ['audit', 'Audit Logs'],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              size="sm"
              variant={tab === id ? 'primary' : 'outline'}
              onClick={() => setTab(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'overview' && dashboardQuery.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Total Users', dashboardQuery.data.total_users],
            ['Approved Providers', dashboardQuery.data.approved_providers],
            ['Pending Verifications', dashboardQuery.data.pending_verifications],
            ['Contact Interactions', dashboardQuery.data.total_contact_interactions],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-2xl border border-brand-border bg-white p-5">
              <p className="text-xs font-medium text-brand-muted">{label}</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-brand-navy">{val}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'verifications' && (
        <div className="space-y-4">
          {verificationsQuery.data?.length === 0 ? (
            <div className="rounded-2xl border border-brand-border bg-white p-8 text-center text-sm text-brand-muted">
              No pending verification requests.
            </div>
          ) : (
            verificationsQuery.data?.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-white p-5"
              >
                <div>
                  <h3 className="font-heading font-bold text-brand-navy">{p.business_name}</h3>
                  <p className="text-xs text-brand-muted">
                    {p.business_address}, {p.city} · {p.contact_number}
                  </p>
                  <p className="mt-1 text-xs text-brand-blue">
                    Documents submitted: {p.documents?.length || 0}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="teal"
                    onClick={() =>
                      apiClient.post(`/admin/providers/${p.id}/approve`).then(refreshAll)
                    }
                  >
                    <Check className="h-4 w-4" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      apiClient
                        .post(`/admin/providers/${p.id}/reject`, {
                          reason: 'Incomplete documentation',
                        })
                        .then(refreshAll)
                    }
                  >
                    <X className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'providers' && (
        <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-border bg-slate-50 text-xs uppercase text-brand-muted">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {providersQuery.data?.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 font-semibold">{p.business_name}</td>
                  <td className="px-4 py-3">{p.city}</td>
                  <td className="px-4 py-3">
                    <Badge>{p.verification_status}</Badge>
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        apiClient.post(`/admin/providers/${p.id}/approve`).then(refreshAll)
                      }
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        apiClient
                          .post(`/admin/providers/${p.id}/suspend`, { reason: 'Policy review' })
                          .then(refreshAll)
                      }
                    >
                      Suspend
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviewsQuery.data?.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-border bg-white p-4 text-sm"
            >
              <div>
                <p className="font-semibold">
                  {r.provider_name} · {r.rating}/5 by {r.customer_name}
                </p>
                <p className="text-brand-muted">{r.comment}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{r.moderation_status}</Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    apiClient
                      .patch(`/admin/reviews/${r.id}/moderation`, {
                        moderation_status: r.moderation_status === 'hidden' ? 'published' : 'hidden',
                      })
                      .then(() => queryClient.invalidateQueries({ queryKey: ['admin-reviews'] }))
                  }
                >
                  {r.moderation_status === 'hidden' ? 'Publish' : 'Hide'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl border border-brand-border bg-white p-5 space-y-2 text-xs">
          {auditQuery.data?.map((log) => (
            <div key={log.id} className="flex justify-between border-b border-slate-100 pb-2">
              <span className="font-mono font-semibold text-brand-navy">{log.action}</span>
              <span className="text-brand-muted">
                {log.resource_type} ({log.resource_id}) · {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
