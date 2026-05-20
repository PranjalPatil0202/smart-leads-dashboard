import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import { leadsApi } from '../api/leads';
import { CreateLeadInput, LeadFilters, UpdateLeadInput } from '../types';

const LEADS_QUERY_KEY = 'leads';

export const useLeads = (filters: Partial<LeadFilters>) => {
  return useQuery({
    queryKey: [LEADS_QUERY_KEY, filters],
    queryFn: () => leadsApi.getLeads(filters),
    placeholderData: (prev) => prev,
  });
};

export const useLead = (id: string) => {
  return useQuery({
    queryKey: [LEADS_QUERY_KEY, id],
    queryFn: () => leadsApi.getLead(id),
    enabled: !!id,
  });
};

export const useCreateLead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLeadInput) => leadsApi.createLead(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead created successfully');
    },
    onError: (error: AxiosError<{ message: string; errors?: string[] }>) => {
      const msg =
        error.response?.data?.errors?.[0] ??
        error.response?.data?.message ??
        'Failed to create lead';
      toast.error(msg);
    },
  });
};

export const useUpdateLead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateLeadInput }) =>
      leadsApi.updateLead(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead updated successfully');
    },
    onError: (error: AxiosError<{ message: string; errors?: string[] }>) => {
      const msg =
        error.response?.data?.errors?.[0] ??
        error.response?.data?.message ??
        'Failed to update lead';
      toast.error(msg);
    },
  });
};

export const useDeleteLead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => leadsApi.deleteLead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [LEADS_QUERY_KEY] });
      toast.success('Lead deleted successfully');
    },
    onError: (error: AxiosError<{ message: string }>) => {
      const msg = error.response?.data?.message ?? 'Failed to delete lead';
      toast.error(msg);
    },
  });
};

export const useExportLeads = () => {
  return useMutation({
    mutationFn: () => leadsApi.exportLeads(),
    onSuccess: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Leads exported successfully');
    },
    onError: () => {
      toast.error('Failed to export leads');
    },
  });
};
