import { apiClient } from './axios';
import { ApiResponse } from '../types';

export interface AnalyticsTotals {
  total: number;
  newLeads: number;
  qualified: number;
  lost: number;
  conversionRate: number;
}

export interface StatusBreakdown {
  _id: string;
  count: number;
}

export interface SourceBreakdown {
  _id: string;
  count: number;
}

export interface MonthlyPoint {
  label: string;
  month: number;
  year: number;
  count: number;
}

export interface AnalyticsData {
  totals: AnalyticsTotals;
  statusBreakdown: StatusBreakdown[];
  sourceBreakdown: SourceBreakdown[];
  monthlyTrend: MonthlyPoint[];
}

export const analyticsApi = {
  getAnalytics: async (): Promise<ApiResponse<AnalyticsData>> => {
    const res = await apiClient.get<ApiResponse<AnalyticsData>>('/analytics');
    return res.data;
  },
};
