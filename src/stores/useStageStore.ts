import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { AxiosError } from 'axios';
import { Stage } from '@/types';
import { stagesApi } from '@/lib/api';

type ApiErrorResponse = { message: string };
type ApiResponse<T> = { data: T; message?: string; status?: number; success: boolean };

type StageStatus = 'idle' | 'loading' | 'success' | 'error';

interface StageState {
  stages: Stage[];
  currentStage: Stage | null;
  stageLoading: boolean;
  stageError: string | null;
  stageStatus: StageStatus;
}

interface StageActions {
  getAllStages: (id?: string) => Promise<void>;
  fetchStageById: (id: string) => Promise<void>;
  createStage: (stage: FormData) => Promise<ApiResponse<Stage>>;
  updateStage: (id: string, stage: FormData | Partial<Stage>) => Promise<ApiResponse<Stage>>;
  deleteStage: (id: string) => Promise<ApiResponse<void>>;
  setCurrentStage: (stage: Stage | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: StageState = {
  stages: [],
  currentStage: null,
  stageLoading: false,
  stageError: null,
  stageStatus: 'idle',
};

const handleApiError = (error: unknown, fallbackMessage: string): string => {
  if (error && typeof error === 'object' && 'isAxiosError' in error) {
    const axiosError = error as AxiosError<ApiErrorResponse>;
    return axiosError.response?.data?.message || fallbackMessage;
  }
  if (error instanceof Error) return error.message;
  return fallbackMessage;
};

export const useStageStore = create<StageState & StageActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

      getAllStages: async (id?: string) => {
  set({  stages: [], stageLoading: true, stageError: null, stageStatus: 'loading' });
  try {
    const response = await stagesApi.getAllStages(id); // make sure your API supports optional id
    set({ stages: response.data, stageLoading: false, stageStatus: 'success' });
  } catch (err) {
    const msg = handleApiError(err, 'Failed to fetch stages');
    set({ stageLoading: false, stageError: msg, stageStatus: 'error' });
  }
},
        fetchStageById: async (id: string) => {
          set({ stageLoading: true, stageError: null, stageStatus: 'loading' });
          try {
            const response = await stagesApi.getById(id);
            set({ currentStage: response.data, stageLoading: false, stageStatus: 'success' });
          } catch (err) {
            const msg = handleApiError(err, 'Failed to fetch stage');
            set({ stageLoading: false, stageError: msg, stageStatus: 'error' });
          }
        },

        createStage: async (stage: FormData) => {
          set({ stageLoading: true, stageError: null, stageStatus: 'loading' });
          try {
            const response = await stagesApi.create(stage);
            set((state) => ({
              stages: [...state.stages, response.data],
              stageLoading: false,
              stageStatus: 'success',
              stageError: null,
            }));
            return {
              data: response.data,
              message: response.message || 'Stage created successfully',
              status: response.status,
              success: true,
            };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to create stage');
            set({ stageLoading: false, stageError: msg, stageStatus: 'error' });
            throw new Error(msg);
          }
        },

        updateStage: async (id: string, stage: FormData | Partial<Stage>) => {
          set({ stageLoading: true, stageError: null, stageStatus: 'loading' });
          try {
            const response = await stagesApi.update(id, stage);
            set((state) => ({
              stages: state.stages.map((s) => (s.id === id ? response.data : s)),
              currentStage: state.currentStage?.id === id ? response.data : state.currentStage,
              stageLoading: false,
              stageStatus: 'success',
              stageError: null,
            }));
            return {
              data: response.data,
              message: response.message || 'Stage updated successfully',
              status: response.status,
              success: true,
            };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to update stage');
            set({ stageLoading: false, stageError: msg, stageStatus: 'error' });
            throw new Error(msg);
          }
        },

        deleteStage: async (id: string) => {
          set({ stageLoading: true, stageError: null, stageStatus: 'loading' });
          try {
            const response = await stagesApi.delete(id);
            set((state) => ({
              stages: state.stages.filter((s) => s.id !== id),
              currentStage: state.currentStage?.id === id ? null : state.currentStage,
              stageLoading: false,
              stageStatus: 'success',
              stageError: null,
            }));
            return {
              data: undefined as void,
              message: response.message || 'Stage deleted successfully',
              status: response.status,
              success: true,
            };
          } catch (err) {
            const msg = handleApiError(err, 'Failed to delete stage');
            set({ stageLoading: false, stageError: msg, stageStatus: 'error' });
            throw new Error(msg);
          }
        },

        setCurrentStage: (stage) => set({ currentStage: stage }),
        clearError: () => set({ stageError: null, stageStatus: 'idle' }),
        resetState: () => set(initialState),
      }),
      {
        name: 'stage-store',
        partialize: (state) => ({
          stages: state.stages,
          currentStage: state.currentStage,
        }),
      }
    )
  )
);
