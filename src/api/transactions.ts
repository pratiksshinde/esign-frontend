import { apiClient } from './client';
import { Transaction, CreateTransactionDto, PaginatedResponse, AuditLog } from '@/types';

export const transactionsApi = {
  list: async (params?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResponse<Transaction>> => {
    const res = await apiClient.get<PaginatedResponse<Transaction>>('/transactions', { params });
    return res.data;
  },

  get: async (id: string): Promise<Transaction> => {
    const res = await apiClient.get<Transaction>(`/transactions/${id}`);
    return res.data;
  },

  create: async (data: CreateTransactionDto): Promise<Transaction> => {
    const res = await apiClient.post<Transaction>('/transactions', data);
    return res.data;
  },

  update: async (id: string, data: Partial<CreateTransactionDto>): Promise<Transaction> => {
    const res = await apiClient.put<Transaction>(`/transactions/${id}`, data);
    return res.data;
  },

  submit: async (id: string): Promise<Transaction> => {
    const res = await apiClient.post<Transaction>(`/transactions/${id}/submit`);
    return res.data;
  },

  updateSellerEmail: async (id: string, sellerEmail: string): Promise<Transaction> => {
    const res = await apiClient.post<Transaction>(`/transactions/${id}/update-seller-email`, { sellerEmail });
    return res.data;
  },

  forwardToSeller: async (id: string): Promise<Transaction> => {
    const res = await apiClient.post<Transaction>(`/transactions/${id}/forward-seller`);
    return res.data;
  },

  getAuditLogs: async (id: string): Promise<AuditLog[]> => {
    const res = await apiClient.get<AuditLog[]>(`/transactions/${id}/audit`);
    return res.data;
  },
};
