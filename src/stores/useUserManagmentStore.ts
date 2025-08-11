import { create } from "zustand";
import { User } from "@/types/userManagement";
import { api } from "@/lib/api";

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}
interface UpdateUserPayload {
  status?: string; // optional now
  [key: string]: string | undefined; // allow dynamic reason fields like lock_reason, rejection_reason
}

interface UserStore {
  users: User[];
  pagination: PaginationMeta | null;
  loading: boolean;
  error: string | null;

  fetchUsers: (page?: number) => Promise<void>;
  getUserById: (id: number) => Promise<User | null>;

  // ✅ return success/error messages
  updateUserStatus: (id: number, payload: UpdateUserPayload) => Promise<{ success?: string; error?: string }>;
  approveUser: (id: number) => Promise<{ success?: string; error?: string }>;
  deleteUser: (id: number) => Promise<{ success?: string; error?: string }>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  users: [],
  pagination: null,
  loading: false,
  error: null,

  fetchUsers: async (page = 1) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(`/v1/admin/users?page=${page}`);
      const users: User[] = res.data?.data || [];
      const pagination: PaginationMeta | null = res.data?.meta?.pagination || null;
      set({ users, pagination, loading: false });
    } catch (err: any) {
      console.error("Fetch users failed:", err);
      set({ error: err.message || "Failed to load users", loading: false });
    }
  },

  getUserById: async (id: number) => {
    try {
      const res = await api.get(`/v1/users/${id}`);
      return res.data?.data as User;
    } catch (err) {
      console.error("Get user by ID failed:", err);
      return null;
    }
  },

  // ✅ update status
    updateUserStatus: async (id: number, payload: UpdateUserPayload,) => {
      console.log(payload);
      
    try {
      const res = await api.post(`/v1/admin/users/status/${id}`, payload);
      const message = res.data?.message || "User status updated successfully";
      // update local store
      const updatedUsers = get().users.map((u) =>
        u.id === id ? { ...u, status } : u
      );
      set({ users: updatedUsers });
      return { success: message };
    } catch (err: any) {
    //   console.error("Update status failed:", err);
      const msg = err.response?.data?.message || err.message || "Failed to update status";
      set({ error: msg });
      return { error: msg };
    }
  },

  // ✅ approve user
  approveUser: async (id: number) => {
    try {
      const res = await api.put(`/v1/admin/users/status/${id}`, { status: "approved" });
      const message = res.data?.message || "User approved successfully";
      const updatedUsers = get().users.map((u) =>
        u.id === id ? { ...u, status: "approved" } : u
      );
      set({ users: updatedUsers });
      return { success: message };
    } catch (err: any) {
      console.error("Approve user failed:", err);
      const msg = err.response?.data?.message || err.message || "Failed to approve user";
      set({ error: msg });
      return { error: msg };
    }
  },

  // ✅ delete user
  deleteUser: async (id: number) => {
    try {
      const res = await api.delete(`/v1/users/${id}`);
      const message = res.data?.message || "User deleted successfully";
      const filtered = get().users.filter((u) => u.id !== id);
      set({ users: filtered });
      return { success: message };
    } catch (err: any) {
      console.error("Delete user failed:", err);
      const msg = err.response?.data?.message || err.message || "Failed to delete user";
      set({ error: msg });
      return { error: msg };
    }
  },
}));
