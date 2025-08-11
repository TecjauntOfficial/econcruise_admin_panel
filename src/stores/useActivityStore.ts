import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Activity, ApiResponse } from '../types';
import { activitiesApi } from '../lib/api';
import { AxiosError } from 'axios';

type ApiErrorResponse = { message: string };

interface ActivityState {
  activities: Activity[];
  currentActivity: Activity | null;
  activityLoading: boolean;
  activityError: string | null;
  activityStatus: 'idle' | 'loading' | 'success' | 'error';
}

interface ActivityActions {
  fetchActivities: () => Promise<void>;
  fetchActivitiesByStage: (stageId: string) => Promise<void>;
  fetchActivityById: (id: string) => Promise<void>;
  createActivity: (activity: FormData) => Promise<ApiResponse<Activity>>;
  updateActivity: (id: string, activity: FormData | Partial<Activity>) => Promise<ApiResponse<Activity>>;
  updateActivityStatus: (id: string, activity: FormData) => Promise<ApiResponse<Activity>>;
  deleteActivity: (id: string) => Promise<ApiResponse<void>>;
  setCurrentActivity: (activity: Activity | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: ActivityState = {
  activities: [],
  currentActivity: null,
  activityLoading: false,
  activityError: null,
  activityStatus: 'idle',
};

// 🔹 Helper: handle API errors
const handleApiError = (error: unknown, fallback: string): string => {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    return axiosError.response?.data?.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
};

// 🔹 Helper: set loading/error/status quickly
const setActivityState = (
  set: any,
  patch: Partial<ActivityState>
) => set(patch);

export const useActivityStore = create<ActivityState & ActivityActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // ✅ Fetch all
        fetchActivities: async () => {
          setActivityState(set, {activities: [], activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.getAll();
            setActivityState(set, {
              activities: res.data,
              activityLoading: false,
              activityStatus: 'success',
            });
          } catch (err) {
            setActivityState(set, {
              activityError: handleApiError(err, 'Failed to fetch activities'),
              activityLoading: false,
              activityStatus: 'error',
            });
          }
        },

        // ✅ Fetch by stage
        fetchActivitiesByStage: async (stageId: string) => {
          setActivityState(set, {activities: [], activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.getAll(stageId);
            setActivityState(set, {
              activities: res.data,
              activityLoading: false,
              activityStatus: 'success',
            });
          } catch (err) {
            setActivityState(set, {
              activityError: handleApiError(err, 'Failed to fetch activities for stage'),
              activityLoading: false,
              activityStatus: 'error',
            });
          }
        },

        // ✅ Fetch single
        fetchActivityById: async (id: string) => {
          setActivityState(set, { activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.getById(id);
            setActivityState(set, {
              currentActivity: res.data,
              activityLoading: false,
              activityStatus: 'success',
            });
          } catch (err) {
            setActivityState(set, {
              activityError: handleApiError(err, 'Failed to fetch activity'),
              activityLoading: false,
              activityStatus: 'error',
            });
          }
        },

        // ✅ Create
        createActivity: async (activity: FormData) => {
          setActivityState(set, { activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.create(activity);
            setActivityState(set, {
              activities: [...get().activities, res.data],
              activityLoading: false,
              activityStatus: 'success',
            });
            return { data: res.data, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to create activity');
            setActivityState(set, { activityError: msg, activityLoading: false, activityStatus: 'error' });
            throw new Error(msg);
          }
        },

        // ✅ Update
        updateActivity: async (id: string, activity: FormData | Partial<Activity>) => {
          setActivityState(set, { activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.update(id, activity);
            setActivityState(set, {
              activities: get().activities.map(a => (a.id === id ? res.data : a)),
              currentActivity: get().currentActivity?.id === id ? res.data : get().currentActivity,
              activityLoading: false,
              activityStatus: 'success',
            });
            return { data: res.data, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to update activity');
            setActivityState(set, { activityError: msg, activityLoading: false, activityStatus: 'error' });
            throw new Error(msg);
          }
        },

        // ✅ Update status
        updateActivityStatus: async (id: string, activity: FormData) => {
          setActivityState(set, { activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.update(id, activity);
            setActivityState(set, {
              activities: get().activities.map(a => (a.id === id ? res.data : a)),
              currentActivity: get().currentActivity?.id === id ? res.data : get().currentActivity,
              activityLoading: false,
              activityStatus: 'success',
            });
            return { data: res.data, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to update activity status');
            setActivityState(set, { activityError: msg, activityLoading: false, activityStatus: 'error' });
            throw new Error(msg);
          }
        },

        // ✅ Delete
        deleteActivity: async (id: string) => {
          setActivityState(set, { activityLoading: true, activityError: null, activityStatus: 'loading' });
          try {
            const res = await activitiesApi.delete(id);
            setActivityState(set, {
              activities: get().activities.filter(a => a.id !== id),
              currentActivity: get().currentActivity?.id === id ? null : get().currentActivity,
              activityLoading: false,
              activityStatus: 'success',
            });
            return { data: undefined as void, message: res.message, status: res.status, success: true };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to delete activity');
            setActivityState(set, { activityError: msg, activityLoading: false, activityStatus: 'error' });
            throw new Error(msg);
          }
        },

        setCurrentActivity: (activity) => set({ currentActivity: activity }),
        clearError: () => set({ activityError: null, activityStatus: 'idle' }),
        resetState: () => set(initialState),
      }),
      {
        name: 'activity-store',
        partialize: (state) => ({
          activities: state.activities,
          currentActivity: state.currentActivity,
        }),
      }
    )
  )
);
