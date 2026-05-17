import { useQuery } from '@tanstack/react-query';
import axios from '../api/axiosInstance';
import type { ILead, PaginatedResponse } from '../types';

export interface LeadFilters {
  page?: number;
  limit?: number;
  status?: string;
  source?: string;
  search?: string;
  sort?: string;
}

const fetchLeads = async (filters: LeadFilters) => {
  const params = new URLSearchParams();
  
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());
  if (filters.status && filters.status !== 'All') params.append('status', filters.status);
  if (filters.source && filters.source !== 'All') params.append('source', filters.source);
  if (filters.search) params.append('search', filters.search);
  if (filters.sort) params.append('sort', filters.sort);

  const { data } = await axios.get<{ success: boolean; data: ILead[], total: number, page: number, limit: number, totalPages: number }>(`/leads?${params.toString()}`);
  return data;
};

export const useLeads = (filters: LeadFilters) => {
  const query = useQuery({
    queryKey: ['leads', filters],
    queryFn: () => fetchLeads(filters),
    keepPreviousData: true,
  } as any);

  return {
    leads: query.data?.data || [],
    pagination: {
      total: query.data?.total || 0,
      page: query.data?.page || 1,
      limit: query.data?.limit || 10,
      totalPages: query.data?.totalPages || 1,
    },
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};

export const useLead = (id: string) => {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: async () => {
      const { data } = await axios.get(`/leads/${id}`);
      return data.data as ILead;
    },
    enabled: !!id,
  });
};
