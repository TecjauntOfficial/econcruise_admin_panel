// stores/useProjectStore.ts
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { ApiResponse, Project } from '../types';
import { projectsApi } from '../lib/api';

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
}

interface ProjectActions {
  fetchProjectsByCompanyId: (companyId: string) => Promise<void>;
  fetchProjectById: (id: string) => Promise<void>;
  createProject: (project: FormData) => Promise<ApiResponse<Project>>;
  // createProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProject: (id: string, project: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  error: null
};

export const useProjectStore = create<ProjectState & ProjectActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        fetchProjectsByCompanyId: async (companyId: string) => {
          set({ loading: true, error: null });
          try {
            const response = await projectsApi.getByCompanyId(companyId);
            set({
              projects: response.data.data,
              loading: false
            });
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to fetch projects',
              loading: false
            });
          }
        },

        fetchProjectById: async (id: string) => {
          set({ loading: true, error: null });
          try {
            const response = await projectsApi.getById(id);
            set({
              currentProject: response.data,
              loading: false
            });
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to fetch project',
              loading: false
            });
          }
        },

        createProject: async (project:FormData) => {
          set({ loading: true, error: null });
          try {
            const response = await projectsApi.create(project);
            set(state => ({
              projects: [...state.projects, response.data],
              loading: false
            }));
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to create project',
              loading: false
            });
          }
        },

        updateProject: async (id, project) => {
          set({ loading: true, error: null });
          try {
            const response = await projectsApi.update(id, project);
            set(state => ({
              projects: state.projects.map(p => p.id === id ? response.data : p),
              currentProject: state.currentProject?.id === id ? response.data : state.currentProject,
              loading: false
            }));
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to update project',
              loading: false
            });
          }
        },

        deleteProject: async (id) => {
          set({ loading: true, error: null });
          try {
            await projectsApi.delete(id);
            set(state => ({
              projects: state.projects.filter(p => p.id !== id),
              currentProject: state.currentProject?.id === id ? null : state.currentProject,
              loading: false
            }));
          } catch (error) {
            set({
              error: error instanceof Error ? error.message : 'Failed to delete project',
              loading: false
            });
          }
        },

        setCurrentProject: (project) => set({ currentProject: project }),
        clearError: () => set({ error: null }),
        resetState: () => set(initialState)
      }),
      {
        name: 'project-store',
        partialize: (state) => ({
          projects: state.projects,
          currentProject: state.currentProject
        })
      }
    )
  )
);
