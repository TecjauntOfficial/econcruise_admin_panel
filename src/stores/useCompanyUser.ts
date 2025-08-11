import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { AxiosError } from "axios";
import { user } from "../types";
import { companyUsersApi } from "@/lib/api";

type ApiErrorResponse = {
  message: string;
};

type ApiResponse<T> = {
  data: T;
  message?: string;
  status?: number;
  success: boolean;
};

interface UserState {
  users: user[];
  currentUser: user | null;
  loading: boolean;
  error: string | null;
  status: "loading" | "success" | "error" | null;
}

interface UserActions {
  fetchUsers: (companyId: string) => Promise<void>;
  fetchUserById: (id: string) => Promise<void>;
  createUser: (user: FormData) => Promise<ApiResponse<user>>;
  updateUser: (id: string, user: FormData | Partial<user>) => Promise<ApiResponse<user>>;
  deleteUser: (id: string) => Promise<ApiResponse<void>>;
  setCurrentUser: (user: user | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  loading: false,
  error: null,
  status: null,
};

export const useCompanyUserStore = create<UserState & UserActions>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,

        // ✅ Fetch all company users
        fetchUsers: async (companyId: string) => {
          set({ loading: true, error: null, status: "loading" });
          try {
            const users = await companyUsersApi.getAll(companyId);
            set({
              users,
              loading: false,
              status: "success",
            });
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            set({
              error: axiosError?.response?.data?.message || "Failed to fetch users",
              loading: false,
              status: "error",
            });
          }
        },

        // ✅ Fetch single user by ID
        fetchUserById: async (id: string) => {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companyUsersApi.getById(id);
            set({
              currentUser: res.data,
              loading: false,
              status: "success",
            });
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            set({
              error: axiosError?.response?.data?.message || "Failed to fetch user",
              loading: false,
              status: "error",
            });
          }
        },

        // ✅ Create user
        createUser: async (form: FormData) => {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companyUsersApi.create(form);
            if (res.success) {
              set((state) => ({
                users: [...state.users, res.data],
                loading: false,
                status: "success",
              }));
              return res;
            } else {
              throw new Error(res.message || "Failed to create user");
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            const message = axiosError?.response?.data?.message || "Failed to create user";
            set({ error: message, loading: false, status: "error" });
            throw new Error(message);
          }
        },

        // ✅ Update user
        updateUser: async (id, updatedData) => {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companyUsersApi.update(id, updatedData);
            if (res.success) {
              set((state) => ({
                users: state.users.map((u) => (u.id === id ? res.data : u)),
                currentUser: state.currentUser?.id === id ? res.data : state.currentUser,
                loading: false,
                status: "success",
              }));
              return res;
            } else {
              throw new Error(res.message || "Failed to update user");
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            const message = axiosError?.response?.data?.message || "Failed to update user";
            set({ error: message, loading: false, status: "error" });
            throw new Error(message);
          }
        },

        // ✅ Delete user
        deleteUser: async (id) => {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companyUsersApi.delete(id);
            if (res.success) {
              set((state) => ({
                users: state.users.filter((u) => u.id !== id),
                currentUser: state.currentUser?.id === id ? null : state.currentUser,
                loading: false,
                status: "success",
              }));
              return res;
            } else {
              throw new Error(res.message || "Failed to delete user");
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>;
            const message = axiosError?.response?.data?.message || "Failed to delete user";
            set({ error: message, loading: false, status: "error" });
            throw new Error(message);
          }
        },

        setCurrentUser: (user) => set({ currentUser: user }),
        clearError: () => set({ error: null, status: null }),
        resetState: () => set(initialState),
      }),
      {
        name: "company-user-store",
        partialize: (state) => ({
          users: state.users,
          currentUser: state.currentUser,
        }),
      }
    )
  )
);
