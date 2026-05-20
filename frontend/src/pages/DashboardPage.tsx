import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Download, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useLeads, useExportLeads } from '../hooks/useLeads';
import { PageHeader } from '../components/layout/Sidebar';
import { StatsCards } from '../components/leads/StatsCards';
import { Button, Spinner, EmptyState } from '../components/ui';
import { LeadCard } from '../components/leads/LeadCard';
import { useDeleteLead } from '../hooks/useLeads';
import { ConfirmDialog } from '../components/ui';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  const { data, isLoading, refetch, isRefetching } = useLeads({
    sort: 'latest',
    page: 1,
  });

  const exportLeads = useExportLeads();
  const deleteMutation = useDeleteLead();

  const leads = data?.data?.data ?? [];
  const pagination = data?.data?.pagination;

  const handleDelete = (id: string) => setDeleteId(id);
  const confirmDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId, {
        onSettled: () => setDeleteId(null),
      });
    }
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] ?? 'there'} 👋`}
        subtitle="Here's what's happening with your leads today."
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void exportLeads.mutate()}
              isLoading={exportLeads.isPending}
              leftIcon={<Download className="w-4 h-4" />}
            >
              Export CSV
            </Button>
            <Link to="/leads/create">
              <Button size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                New Lead
              </Button>
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <StatsCards leads={leads} />

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-surface-900">
              Recent Leads
              {pagination && (
                <span className="ml-2 text-sm font-normal text-surface-500">
                  ({pagination.totalItems} total)
                </span>
              )}
            </h2>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void refetch()}
                isLoading={isRefetching}
                leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
              >
                Refresh
              </Button>
              <Link to="/leads" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
                View all →
              </Link>
            </div>
          </div>

          {leads.length === 0 ? (
            <EmptyState
              title="No leads yet"
              description="Start by creating your first lead to track your sales pipeline."
              icon={<Plus className="w-6 h-6" />}
              action={
                <Link to="/leads/create">
                  <Button leftIcon={<Plus className="w-4 h-4" />}>
                    Create your first lead
                  </Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {leads.slice(0, 6).map((lead) => (
                <LeadCard
                  key={lead._id}
                  lead={lead}
                  onDelete={handleDelete}
                  isDeleting={deleteMutation.isPending && deleteId === lead._id}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete Lead"
        message="Are you sure you want to delete this lead? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

export default DashboardPage;
