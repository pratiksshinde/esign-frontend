import { apiClient } from './client';
import { User, PropertyDetail } from '@/types';

export const usersApi = {
  list: async (): Promise<User[]> => {
    const res = await apiClient.get<User[]>('/users');
    return res.data;
  },

  create: async (data: Partial<User> & { password: string }): Promise<User> => {
    const res = await apiClient.post<User>('/users', data);
    return res.data;
  },

  update: async (id: string, data: Partial<User>): Promise<User> => {
    const res = await apiClient.put<User>(`/users/${id}`, data);
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
};

export const propertiesApi = {
  search: async (address: string): Promise<PropertyDetail[]> => {
    const res = await apiClient.get<PropertyDetail[]>('/properties', { params: { address } });
    return res.data;
  },

  get: async (id: string): Promise<PropertyDetail> => {
    const res = await apiClient.get<PropertyDetail>(`/properties/${id}`);
    return res.data;
  },
};
