import { apiClient } from './axios';
import {
  ApiResponse,
  CreateLeadInput,
  Lead,
  LeadFilters,
  PaginatedLeads,
  UpdateLeadInput,
} from '../types';

export const leadsApi = {
  getLeads: async (
    filters: Partial<LeadFilters>
  ): Promise<ApiResponse<PaginatedLeads>> => {
    const params = new URLSearchParams();

    if (filters.search) params.set('search', filters.search);
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', String(filters.page));

    const res = await apiClient.get<ApiResponse<PaginatedLeads>>(
      `/leads?${params.toString()}`
    );
    return res.data;
  },

  getLead: async (id: string): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await apiClient.get<ApiResponse<{ lead: Lead }>>(`/leads/${id}`);
    return res.data;
  },

  createLead: async (input: CreateLeadInput): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await apiClient.post<ApiResponse<{ lead: Lead }>>('/leads', input);
    return res.data;
  },

  updateLead: async (
    id: string,
    input: UpdateLeadInput
  ): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await apiClient.put<ApiResponse<{ lead: Lead }>>(`/leads/${id}`, input);
    return res.data;
  },

  deleteLead: async (id: string): Promise<ApiResponse<null>> => {
    const res = await apiClient.delete<ApiResponse<null>>(`/leads/${id}`);
    return res.data;
  },

  exportLeads: async (): Promise<Blob> => {
    const res = await apiClient.get('/leads/export', {
      responseType: 'blob',
    });
    return res.data as Blob;
  },
};
