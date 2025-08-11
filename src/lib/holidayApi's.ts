// src/lib/api/holidayApi.ts
// import { api } from "@/lib/apiClient"; // your axios instance

import { api } from "./api";

export type Holiday = {
  id: string;
  holiday_name: string;
  start_date: string;
    end_date: string;
    time: string;
    date: string;
  description?: string;
};

export type ApiResponse<T> = {
  data: T;
  message?: string;
  status?: number;
  success: boolean;
};

export const holidayApi = {
  // ✅ get all holidays (companyId optional if your endpoint needs it)
  getAll: async (): Promise<Holiday[]> => {
    const response = await api.get(`/holiday`);
    return response.data.data as Holiday[];
  },

  // ✅ get single holiday by id
  getById: async (id: string): Promise<ApiResponse<Holiday>> => {
    const response = await api.get(`/holiday/${id}`);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ create holiday
  create: async (formData: FormData | Partial<Holiday>): Promise<ApiResponse<Holiday>> => {
    const response = await api.post(`/holiday`, formData);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ update holiday
  update: async (
    id: string,
    body: Partial<Holiday> | FormData
  ): Promise<ApiResponse<Holiday>> => {
    const response = await api.post(`/holiday/${id}`, body);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ delete holiday
  delete: async (id: string): Promise<ApiResponse<void>> => {
    await api.delete(`/holiday/${id}`);
    return {
      data: undefined,
      message: "Holiday deleted successfully",
      status: 200,
      success: true,
    };
  },
};
