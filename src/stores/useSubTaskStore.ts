import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Subtask, ApiResponse } from '../types';
import { subtasksApi } from '../lib/api';
import { AxiosError } from 'axios';

type ApiErrorResponse = {
  message: string;
};

interface SubtaskState {
  subtasks: Subtask[];
  currentSubtask: Subtask | null;
  subtaskLoading: boolean;
  subtaskError: string | null;
  subtaskStatus: 'idle' | 'loading' | 'success' | 'error';
}

interface SubtaskActions {
  fetchSubtasks: () => Promise<void>;
  fetchSubtasksByTask: (taskId: string) => Promise<void>;
  fetchSubtaskById: (id: string) => Promise<void>;
  createSubtask: (subtask: FormData) => Promise<ApiResponse<Subtask>>;
  updateSubtask: (id: string, subtask: FormData | Partial<Subtask>) => Promise<ApiResponse<Subtask>>;
  deleteSubtask: (id: string) => Promise<ApiResponse<void>>;
  setCurrentSubtask: (subtask: Subtask | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: SubtaskState = {
  subtasks: [],
  currentSubtask: null,
  subtaskLoading: false,
  subtaskError: null,
  subtaskStatus: 'idle',
};

// 🔹 Helper to handle errors
const handleApiError = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    return axiosError.response?.data?.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
};

// 🔹 Helper to set state
const setSubtaskState = (set: any, patch: Partial<SubtaskState>) => set(patch);

export const useSubtaskStore = create<SubtaskState & SubtaskActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // ✅ Fetch all subtasks
        fetchSubtasks: async () => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.getAll();
            setSubtaskState(set, { subtasks: res.data, subtaskLoading: false, subtaskStatus: 'success' });
          } catch (err) {
            setSubtaskState(set, {
              subtaskError: handleApiError(err, 'Failed to fetch subtasks'),
              subtaskLoading: false,
              subtaskStatus: 'error',
            });
          }
        },

        // ✅ Fetch subtasks by task
        fetchSubtasksByTask: async (taskId: string) => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.getAll(taskId);
            setSubtaskState(set, { subtasks: res.data, subtaskLoading: false, subtaskStatus: 'success' });
          } catch (err) {
            setSubtaskState(set, {
              subtaskError: handleApiError(err, 'Failed to fetch subtasks for task'),
              subtaskLoading: false,
              subtaskStatus: 'error',
            });
          }
        },

        // ✅ Fetch single subtask
        fetchSubtaskById: async (id: string) => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.getById(id);
            setSubtaskState(set, { currentSubtask: res.data, subtaskLoading: false, subtaskStatus: 'success' });
          } catch (err) {
            setSubtaskState(set, {
              subtaskError: handleApiError(err, 'Failed to fetch subtask'),
              subtaskLoading: false,
              subtaskStatus: 'error',
            });
          }
        },

        // ✅ Create subtask
        createSubtask: async (subtask: FormData) => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.create(subtask);
            setSubtaskState(set, {
              subtasks: [...get().subtasks, res.data],
              subtaskLoading: false,
              subtaskStatus: 'success',
            });
            return { data: res.data, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to create subtask');
            setSubtaskState(set, { subtaskError: msg, subtaskLoading: false, subtaskStatus: 'error' });
            throw new Error(msg);
          }
        },

        // ✅ Update subtask
        updateSubtask: async (id: string, subtask: FormData | Partial<Subtask>) => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.update(id, subtask);
            setSubtaskState(set, {
              subtasks: get().subtasks.map(s => (s.id === id ? res.data : s)),
              currentSubtask: get().currentSubtask?.id === id ? res.data : get().currentSubtask,
              subtaskLoading: false,
              subtaskStatus: 'success',
            });
            return { data: res.data, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to update subtask');
            setSubtaskState(set, { subtaskError: msg, subtaskLoading: false, subtaskStatus: 'error' });
            throw new Error(msg);
          }
        },

        // ✅ Delete subtask
        deleteSubtask: async (id: string) => {
          setSubtaskState(set, { subtaskLoading: true, subtaskError: null, subtaskStatus: 'loading' });
          try {
            const res = await subtasksApi.delete(id);
            setSubtaskState(set, {
              subtasks: get().subtasks.filter(s => s.id !== id),
              currentSubtask: get().currentSubtask?.id === id ? null : get().currentSubtask,
              subtaskLoading: false,
              subtaskStatus: 'success',
            });
            return { data: undefined as void, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to delete subtask');
            setSubtaskState(set, { subtaskError: msg, subtaskLoading: false, subtaskStatus: 'error' });
            throw new Error(msg);
          }
        },

        setCurrentSubtask: (subtask) => set({ currentSubtask: subtask }),
        clearError: () => set({ subtaskError: null, subtaskStatus: 'idle' }),
        resetState: () => set(initialState),
      }),
      {
        name: 'subtask-store',
        partialize: (state) => ({
          subtasks: state.subtasks,
          currentSubtask: state.currentSubtask,
        }),
      }
    )
  )
);
