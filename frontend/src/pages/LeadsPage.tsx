import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Download, LayoutGrid, List, Users } from 'lucide-react';
import { useLeads, useDeleteLead, useExportLeads } from '../hooks/useLeads';
import { useDebounce } from '../hooks/useDebounce';
import { LeadFilters, SortOrder, LeadStatus, LeadSource } from '../types';
import { PageHeader } from '../components/layout/Sidebar';
import { LeadFiltersBar, Pagination } from '../components/leads/LeadFilters';
import { LeadCard, LeadRow } from '../components/leads/LeadCard';
import { Button, Spinner, EmptyState, ConfirmDialog } from '../components/ui';

const DEFAULT_FILTERS: LeadFilters = {
  search: '',
  status: '',
  source: '',
  sort: 'latest',
  page: 1,
};

type ViewMode = 'grid' | 'table';

const LeadsPage: React.FC = () => {
  const [filters, setFilters] = useState<LeadFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(filters.search, 400);

  const { data, isLoading, isFetching } = useLeads({
    ...filters,
    search: debouncedSearch,
  });

  const deleteMutation = useDeleteLead();
  const exportLeads = useExportLeads();

  const leads = data?.data?.data ?? [];
  const pagination = data?.data?.pagination;

  const handleFilterChange = useCallback(
    (key: keyof LeadFilters, value: string | number) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        ...(key !== 'page' ? { page: 1 } : {}),
      }));
    },
    []
  );

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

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
        title="Leads"
        subtitle="Manage and track your sales pipeline"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Leads' }]}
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

      <LeadFiltersBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        totalItems={pagination?.totalItems ?? 0}
      />

      {/* View Toggle */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-surface-500">
          {isFetching && !isLoading && (
            <span className="text-brand-600 animate-pulse-subtle">Updating...</span>
          )}
        </p>
        <div className="flex items-center gap-1 bg-surface-100 p-1 rounded-lg">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md transition-all duration-200 ${
              viewMode === 'table'
                ? 'bg-white shadow-sm text-brand-600'
                : 'text-surface-400 hover:text-surface-600'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition-all duration-200 ${
              viewMode === 'grid'
                ? 'bg-white shadow-sm text-brand-600'
                : 'text-surface-400 hover:text-surface-600'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : leads.length === 0 ? (
        <EmptyState
          title="No leads found"
          description={
            filters.search || filters.status || filters.source
              ? "Try adjusting your filters to find what you're looking for."
              : 'Get started by creating your first lead.'
          }
          icon={<Users className="w-6 h-6" />}
          action={
            !filters.search && !filters.status && !filters.source ? (
              <Link to="/leads/create">
                <Button leftIcon={<Plus className="w-4 h-4" />}>
                  Create your first lead
                </Button>
              </Link>
            ) : undefined
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {leads.map((lead) => (
            <LeadCard
              key={lead._id}
              lead={lead}
              onDelete={handleDelete}
              isDeleting={deleteMutation.isPending && deleteId === lead._id}
            />
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  {['Lead', 'Status', 'Source', 'Created', 'Actions'].map((col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <LeadRow
                    key={lead._id}
                    lead={lead}
                    onDelete={handleDelete}
                    isDeleting={deleteMutation.isPending && deleteId === lead._id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          hasNextPage={pagination.hasNextPage}
          hasPrevPage={pagination.hasPrevPage}
          onPageChange={(page) => handleFilterChange('page', page)}
        />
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

export default LeadsPage;
