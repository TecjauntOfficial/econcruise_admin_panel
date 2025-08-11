import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Task, ApiResponse } from '../types';
import { tasksApi } from '../lib/api';
import { AxiosError } from 'axios';

type ApiErrorResponse = {
  message: string;
};

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  taskLoading: boolean;
  taskError: string | null;
  taskStatus: 'idle' | 'loading' | 'success' | 'error';
}

interface TaskActions {
  fetchTasks: () => Promise<void>;
  fetchTasksByActivity: (activityId: string) => Promise<void>;
  fetchTaskById: (id: string) => Promise<void>;
  createTask: (task: FormData) => Promise<ApiResponse<Task>>;
  updateTask: (id: string, task: FormData | Partial<Task>) => Promise<ApiResponse<Task>>;
  deleteTask: (id: string) => Promise<ApiResponse<void>>;
  setCurrentTask: (task: Task | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: TaskState = {
  tasks: [],
  currentTask: null,
  taskLoading: false,
  taskError: null,
  taskStatus: 'idle',
};

// 🔹 Helper for API error handling
const handleApiError = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    return axiosError.response?.data?.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
};

// 🔹 Helper for setting state
const setTaskState = (set: any, patch: Partial<TaskState>) => set(patch);

export const useTaskStore = create<TaskState & TaskActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        fetchTasks: async () => {
          setTaskState(set, {  tasks: [], taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.getAll();
            setTaskState(set, { tasks: res.data, taskLoading: false, taskStatus: 'success' });
          } catch (err) {
            setTaskState(set, {
              taskError: handleApiError(err, 'Failed to fetch tasks'),
              taskLoading: false,
              taskStatus: 'error',
            });
          }
        },

        fetchTasksByActivity: async (activityId: string) => {
          setTaskState(set, {  tasks: [], taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.getAll(activityId);
            setTaskState(set, { tasks: res.data, taskLoading: false, taskStatus: 'success' });
          } catch (err) {
            setTaskState(set, {
              taskError: handleApiError(err, 'Failed to fetch tasks for activity'),
              taskLoading: false,
              taskStatus: 'error',
            });
          }
        },

        fetchTaskById: async (id: string) => {
          setTaskState(set, { taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.getById(id);
            setTaskState(set, { currentTask: res.data, taskLoading: false, taskStatus: 'success' });
          } catch (err) {
            setTaskState(set, {
              taskError: handleApiError(err, 'Failed to fetch task'),
              taskLoading: false,
              taskStatus: 'error',
            });
          }
        },

        createTask: async (task: FormData) => {
          setTaskState(set, { taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.create(task);
            if (res.data.code === 200 || res.data.code === 201) {
              setTaskState(set, {
                tasks: [...get().tasks, res.data],
                taskLoading: false,
                taskStatus: 'success',
              });
              return { data: res.data, message: res.message, status: res.status, success: true };
            } else {
              throw new Error('Unexpected response status');
            }
          } catch (err) {
            const msg = handleApiError(err, 'Failed to create task');
            setTaskState(set, { taskError: msg, taskLoading: false, taskStatus: 'error' });
            throw new Error(msg);
          }
        },

        updateTask: async (id: string, task: FormData | Partial<Task>) => {
          setTaskState(set, { taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.update(id, task);
            if (res.data.code === 200) {
              setTaskState(set, {
                tasks: get().tasks.map(t => (t.id === id ? res.data : t)),
                currentTask: get().currentTask?.id === id ? res.data : get().currentTask,
                taskLoading: false,
                taskStatus: 'success',
              });
              return { data: res.data, message: res.message, status: res.status, success: true };
            } else {
              throw new Error('Unexpected response status');
            }
          } catch (err) {
            const msg = handleApiError(err, 'Failed to update task');
            setTaskState(set, { taskError: msg, taskLoading: false, taskStatus: 'error' });
            throw new Error(msg);
          }
            },
        

        deleteTask: async (id: string) => {
          setTaskState(set, { taskLoading: true, taskError: null, taskStatus: 'loading' });
          try {
            const res = await tasksApi.delete(id);
            if (res.code === 200 || res.status === 204) {
              setTaskState(set, {
                tasks: get().tasks.filter(t => t.id !== id),
                currentTask: get().currentTask?.id === id ? null : get().currentTask,
                taskLoading: false,
                taskStatus: 'success',
              });
              return { data: undefined as void, message: res.message, status: res.status, success: true };
            } else {
              throw new Error('Unexpected response status');
            }
          } catch (err) {
            const msg = handleApiError(err, 'Failed to delete task');
            setTaskState(set, { taskError: msg, taskLoading: false, taskStatus: 'error' });
            throw new Error(msg);
          }
        },

        setCurrentTask: (task) => set({ currentTask: task }),
        clearError: () => set({ taskError: null, taskStatus: 'idle' }),
        resetState: () => set(initialState),
      }),
      {
        name: 'task-store',
        partialize: state => ({
          tasks: state.tasks,
          currentTask: state.currentTask,
        }),
      }
    )
  )
);
