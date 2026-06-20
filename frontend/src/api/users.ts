import { api } from './client';
import type { Paginated, User, UserInput } from '../types';

export interface ListParams {
  page: number;
  pageSize: number;
  sortBy: string;
  order: 'asc' | 'desc';
}

export const usersApi = {
  list: (params: ListParams) => {
    const qs = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      sortBy: params.sortBy,
      order: params.order,
    });
    return api.get<Paginated<User>>(`/api/v1/users?${qs.toString()}`);
  },
  get: (id: string) => api.get<User>(`/api/v1/users/${id}`),
  create: (data: UserInput) => api.post<User>('/api/v1/users', data),
  update: (id: string, data: Partial<UserInput>) => api.patch<User>(`/api/v1/users/${id}`, data),
  remove: (id: string) => api.del<void>(`/api/v1/users/${id}`),
};
