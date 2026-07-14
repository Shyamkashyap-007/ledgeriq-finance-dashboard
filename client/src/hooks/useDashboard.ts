import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

export function useDashboardSummary() {
  return useQuery({
    queryKey: ['dashboard_summary'],
    queryFn: async () => {
      const { data } = await apiClient.get('/summary');
      return data.data;
    },
  });
}

export function useSmartInsights() {
  return useQuery({
    queryKey: ['smart_insights'],
    queryFn: async () => {
      const { data } = await apiClient.get('/insights');
      return data.data;
    },
  });
}
