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
    <div className="mx-auto w-full space-y-8 px-4 py-8 sm:px-8 lg:px-14 lg:py-12 xl:px-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E3E6EC] pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#056CB8]">
            Governance & Verification
          </p>
          <h1 className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold text-[#010101]">
            <ShieldCheck className="h-6 w-6 text-[#056CB8]" />
            Administrator Console
          </h1>
          <p className="mt-1 text-sm text-[#5C626E]">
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
              variant={tab === id ? 'blue' : 'outline'}
              onClick={() => setTab(id)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {tab === 'overview' && dashboardQuery.data && (
        <div className="grid grid-cols-2 gap-4">
          {[
            ['Total Users', dashboardQuery.data.total_users],
            ['Approved Providers', dashboardQuery.data.approved_providers],
            ['Pending Verifications', dashboardQuery.data.pending_verifications],
            ['Contact Interactions', dashboardQuery.data.total_contact_interactions],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-[#5C626E]">{label}</p>
              <p className="mt-1 font-heading text-3xl font-extrabold text-[#010101]">{val}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'verifications' && (
        <div className="space-y-4">
          {verificationsQuery.data?.length === 0 ? (
            <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-8 text-center text-sm text-[#5C626E]">
              No pending verification requests.
            </div>
          ) : (
            verificationsQuery.data?.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E3E6EC] bg-white p-5 shadow-sm"
              >
                <div>
                  <h3 className="font-heading font-bold text-[#010101]">{p.business_name}</h3>
                  <p className="text-xs text-[#5C626E]">
                    {p.business_address}, {p.city} · {p.contact_number}
                  </p>
                  <p className="mt-1 text-xs text-[#056CB8]">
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
        <div className="overflow-x-auto rounded-[6px] border border-[#E3E6EC] bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E3E6EC] bg-[#F3F5F9] text-xs uppercase text-[#5C626E]">
              <tr>
                <th className="px-4 py-3">Business</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {providersQuery.data?.map((p) => (
                <tr key={p.id} className="border-b border-[#E3E6EC] last:border-0">
                  <td className="px-4 py-3 font-semibold text-[#010101]">{p.business_name}</td>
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
              className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#E3E6EC] bg-white p-4 text-sm shadow-sm"
            >
              <div>
                <p className="font-semibold text-[#010101]">
                  {r.provider_name} · {r.rating}/5 by {r.customer_name}
                </p>
                <p className="text-[#5C626E]">{r.comment}</p>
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
        <div className="rounded-[6px] border border-[#E3E6EC] bg-white p-5 space-y-2 text-xs shadow-sm">
          {auditQuery.data?.map((log) => (
            <div key={log.id} className="flex justify-between border-b border-[#E3E6EC] pb-2">
              <span className="font-mono font-semibold text-[#010101]">{log.action}</span>
              <span className="text-[#5C626E]">
                {log.resource_type} ({log.resource_id}) · {new Date(log.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
