import { apiClient } from './client';
import { Document, DocumentTag, PlacedTag } from '@/types';

export const documentsApi = {
  upload: async (transactionId: string, file: File, name?: string): Promise<Document> => {
    const form = new FormData();
    form.append('file', file);
    form.append('transactionId', transactionId);
    if (name) form.append('name', name);
    const res = await apiClient.post<Document>('/documents/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  get: async (id: string): Promise<Document> => {
    const res = await apiClient.get<Document>(`/documents/${id}`);
    return res.data;
  },

  saveTags: async (id: string, tags: Omit<PlacedTag, 'id'>[]): Promise<DocumentTag[]> => {
    const res = await apiClient.post<DocumentTag[]>(`/documents/${id}/tags`, { tags });
    return res.data;
  },

  sign: async (id: string, signatureData?: string): Promise<Document> => {
    const res = await apiClient.post<Document>(`/documents/${id}/sign`, { signatureData });
    return res.data;
  },

  getFileUrl: (id: string) => `${import.meta.env.VITE_API_URL || '/api'}/documents/${id}/file`,

  getFileBlobUrl: async (id: string): Promise<string> => {
    const res = await apiClient.get<Blob>(`/documents/${id}/file`, {
      responseType: 'blob',
    });
    return URL.createObjectURL(res.data);
  },

  getFileArrayBuffer: async (id: string): Promise<ArrayBuffer> => {
    const res = await apiClient.get<ArrayBuffer>(`/documents/${id}/file`, {
      responseType: 'arraybuffer',
    });
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/documents/${id}`);
  },
};
