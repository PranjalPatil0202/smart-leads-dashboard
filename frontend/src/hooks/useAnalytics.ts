import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../api/analytics';

export const useAnalytics = () =>
  useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsApi.getAnalytics(),
    staleTime: 60_000,
  });
