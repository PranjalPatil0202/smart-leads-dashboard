import React from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';
import { LeadFilters, LeadStatus, LeadSource, SortOrder } from '../../types';
import { Input, Select, Button } from '../ui';
import { LEAD_STATUSES, LEAD_SOURCES } from '../../utils';

interface LeadFiltersProps {
  filters: LeadFilters;
  onFilterChange: (key: keyof LeadFilters, value: string | number) => void;
  onReset: () => void;
  totalItems: number;
}

export const LeadFiltersBar: React.FC<LeadFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
  totalItems,
}) => {
  const hasActiveFilters =
    filters.search ||
    filters.status ||
    filters.source ||
    filters.sort !== 'latest';

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...LEAD_STATUSES.map((s) => ({ value: s, label: s })),
  ];

  const sourceOptions = [
    { value: '', label: 'All Sources' },
    ...LEAD_SOURCES.map((s) => ({ value: s, label: s })),
  ];

  const sortOptions = [
    { value: 'latest', label: 'Latest First' },
    { value: 'oldest', label: 'Oldest First' },
  ];

  return (
    <div className="card p-4 mb-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 min-w-0">
          <Input
            type="text"
            placeholder="Search by name or email..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            leftElement={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex gap-3 flex-wrap">
          <Select
            options={statusOptions}
            value={filters.status}
            onChange={(e) =>
              onFilterChange('status', e.target.value as LeadStatus | '')
            }
            className="w-36"
          />
          <Select
            options={sourceOptions}
            value={filters.source}
            onChange={(e) =>
              onFilterChange('source', e.target.value as LeadSource | '')
            }
            className="w-36"
          />
          <Select
            options={sortOptions}
            value={filters.sort}
            onChange={(e) =>
              onFilterChange('sort', e.target.value as SortOrder)
            }
            className="w-36"
          />
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              leftIcon={<X className="w-3.5 h-3.5" />}
              className="text-surface-500"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100">
        <p className="text-xs text-surface-500">
          <span className="font-semibold text-surface-800">{totalItems}</span>{' '}
          {totalItems === 1 ? 'lead' : 'leads'} found
        </p>
        {hasActiveFilters && (
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3 text-brand-500" />
            <span className="text-xs text-brand-600 font-medium">Filters active</span>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== PAGINATION =====
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  hasNextPage,
  hasPrevPage,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i + 1;
    if (currentPage <= 3) return i + 1;
    if (currentPage >= totalPages - 2) return totalPages - 4 + i;
    return currentPage - 2 + i;
  });

  return (
    <div className="flex items-center justify-between mt-6">
      <p className="text-sm text-surface-500">
        Page{' '}
        <span className="font-medium text-surface-800">{currentPage}</span>{' '}
        of{' '}
        <span className="font-medium text-surface-800">{totalPages}</span>
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={!hasPrevPage}
        >
          Previous
        </Button>
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${
              page === currentPage
                ? 'bg-brand-600 text-white'
                : 'hover:bg-surface-100 text-surface-600'
            }`}
          >
            {page}
          </button>
        ))}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={!hasNextPage}
        >
          Next
        </Button>
      </div>
    </div>
  );
};
