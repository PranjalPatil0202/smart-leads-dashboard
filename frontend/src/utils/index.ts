import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LeadStatus, LeadSource } from '../types';

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getStatusColor = (status: LeadStatus): string => {
  const colors: Record<LeadStatus, string> = {
    New: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    Contacted: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    Qualified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    Lost: 'bg-red-50 text-red-600 ring-1 ring-red-200',
  };
  return colors[status];
};

export const getSourceColor = (source: LeadSource): string => {
  const colors: Record<LeadSource, string> = {
    Website: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    Instagram: 'bg-pink-50 text-pink-700 ring-1 ring-pink-200',
    Referral: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200',
  };
  return colors[source];
};

export const LEAD_STATUSES: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Lost'];
export const LEAD_SOURCES: LeadSource[] = ['Website', 'Instagram', 'Referral'];

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
