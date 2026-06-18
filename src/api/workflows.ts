import { apiClient } from './client';
import { Workflow } from '@/types';

export const workflowsApi = {
  getByDocument: async (documentId: string): Promise<Workflow | null> => {
    const res = await apiClient.get<Workflow | null>(`/workflows/document/${documentId}`);
    return res.data;
  },

  create: async (data: { documentId: string; role2Email: string }): Promise<Workflow> => {
    const res = await apiClient.post<Workflow>('/workflows', data);
    return res.data;
  },

  submit: async (id: string): Promise<Workflow> => {
    const res = await apiClient.post<Workflow>(`/workflows/${id}/submit`);
    return res.data;
  },

  updateRole3Email: async (id: string, role3Email: string): Promise<Workflow> => {
    const res = await apiClient.patch<Workflow>(`/workflows/${id}/role3-email`, { role3Email });
    return res.data;
  },
};
