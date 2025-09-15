import { create } from "zustand";
import { api } from "@/lib/api";

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  read_at: string | null;
  created_at: string;
  updated_at: string;
  // Add extra fields if needed (loan_status, sender, receiver, etc.)
}

interface PaginatedResponse {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  next_page_url: string | null;
  prev_page_url: string | null;
}

interface NotificationStore {
  notifications: Notification[];
  pagination: PaginatedResponse | null;
  loading: boolean;
  error: string | null;

  fetchNotifications: (page?: number, perPage?: number) => Promise<void>;
  markAsRead: (id: number) => Promise<{ success?: string; error?: string }>;
  deleteNotification: (id: number) => Promise<{ success?: string; error?: string }>;
  clearAll: () => void;
}

const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  pagination: null,
  loading: false,
  error: null,

  fetchNotifications: async (page = 1, perPage = 15) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(`/v1/notifications?page=${page}&per_page=${perPage}`);
      const data = res.data?.data?.notifications;

      const list: Notification[] = data?.data || [];
      const pagination: PaginatedResponse = {
        current_page: data?.current_page,
        last_page: data?.last_page,
        per_page: data?.per_page,
        total: data?.total,
        next_page_url: data?.next_page_url,
        prev_page_url: data?.prev_page_url,
      };

      set((state) => ({
        notifications: page === 1 ? list : [...state.notifications, ...list],
        pagination,
        loading: false,
      }));
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to load notifications";
      set({ error: msg, loading: false });
    }
  },

  markAsRead: async (id: number) => {
    try {
      const res = await api.patch(`/v1/notifications/${id}/read`);
      set({
        notifications: get().notifications.map((n) =>
          n.id === id ? { ...n, read_at: new Date().toISOString() } : n
        ),
      });
      return { success: res.data?.message || "Notification marked as read" };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to mark as read";
      return { error: msg };
    }
  },

  deleteNotification: async (id: number) => {
    try {
      await api.delete(`/v1/notifications/${id}`);
      set({
        notifications: get().notifications.filter((n) => n.id !== id),
      });
      return { success: "Notification deleted successfully" };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to delete notification";
      return { error: msg };
    }
  },

  clearAll: () => set({ notifications: [], pagination: null }),
}));

export default useNotificationStore;
