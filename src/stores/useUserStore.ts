import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { AxiosError } from 'axios'
import { user } from '../types'
import { usersApi } from '../lib/api'

type ApiErrorResponse = {
  message: string
}

type ApiResponse<T> = {
  data: T
  message?: string
  status: number
  success: boolean
}

interface UserState {
  users: user[]
  currentUser: user | null
  loading: boolean
  error: string | null
  status: string | null
  pagination: {
    page: number
    limit: number
    total: number
    hasNext: boolean
    hasPrev: boolean
  }
}

interface UserActions {
  fetchUsers: (page?: number, limit?: number) => Promise<void>
  fetchUserById: (id: string) => Promise<void>
  createUser: (user: FormData) => Promise<ApiResponse<user>>
  updateUser: (id: string, user: FormData | Partial<user>) => Promise<ApiResponse<user>>
  deleteUser: (id: string) => Promise<ApiResponse<void>>
  setCurrentUser: (user: user | null) => void
  clearError: () => void
  resetState: () => void
}

const initialState: UserState = {
  users: [],
  currentUser: null,
  loading: false,
  error: null,
  status: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    hasNext: false,
    hasPrev: false,
  },
}

export const useUserStore = create<UserState & UserActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        fetchUsers: async (page = 1, limit = 10) => {
          set({ loading: true, error: null, status: 'loading' })
          try {
            const res = await usersApi.getAll(page, limit)
            set({
              users: res.data,
              pagination: {
                page: res.page,
                limit: res.limit,
                total: res.total,
                hasNext: res.hasNext,
                hasPrev: res.hasPrev,
              },
              loading: false,
              status: 'success',
            })
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            set({
              error: axiosError?.response?.data?.message || 'Failed to fetch users',
              loading: false,
              status: 'error',
            })
          }
        },

        fetchUserById: async (id: string) => {
          set({ loading: true, error: null, status: 'loading' })
          try {
            const res = await usersApi.getById(id)
            set({
              currentUser: res.data,
              loading: false,
              status: 'success',
            })
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            set({
              error: axiosError?.response?.data?.message || 'Failed to fetch user',
              loading: false,
              status: 'error',
            })
          }
        },

        createUser: async (user: FormData) => {
          set({ loading: true, error: null, status: 'loading' })
          try {
            const res = await usersApi.create(user)
            if (res.code === 200 || res.code === 201) {
              set((state) => ({
                users: [...state.users, res.data],
                loading: false,
                status: 'success',
              }))
              return {
                data: res.data,
                message: res.message || 'User created',
                status: res.status,
                success: true,
              }
            } else {
              throw new Error('Unexpected response code')
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || 'Failed to create user'
            set({ error: message, loading: false, status: 'error' })
            throw new Error(message)
          }
        },

        updateUser: async (id, user) => {
          set({ loading: true, error: null, status: 'loading' })
          try {
            const res = await usersApi.update(id, user)
            if (res.code === 200) {
              set((state) => ({
                users: state.users.map((u) => (u.id === id ? res.data : u)),
                currentUser: state.currentUser?.id === id ? res.data : state.currentUser,
                loading: false,
                status: 'success',
              }))
              return {
                data: res.data,
                message: res.message || 'User updated',
                status: res.status,
                success: true,
              }
            } else {
              throw new Error('Unexpected response code')
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || 'Failed to update user'
            set({ error: message, loading: false, status: 'error' })
            throw new Error(message)
          }
        },

        deleteUser: async (id) => {
          set({ loading: true, error: null, status: 'loading' })
          try {
            const res = await usersApi.delete(id)
            if (res.code === 200 || res.status === 204) {
              set((state) => ({
                users: state.users.filter((u) => u.id !== id),
                currentUser: state.currentUser?.id === id ? null : state.currentUser,
                loading: false,
                status: 'success',
              }))
              return {
                data: undefined as void,
                message: res.message || 'User deleted',
                status: res.status,
                success: true,
              }
            } else {
              throw new Error('Unexpected response code')
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || 'Failed to delete user'
            set({ error: message, loading: false, status: 'error' })
            throw new Error(message)
          }
        },

        setCurrentUser: (user) => set({ currentUser: user }),
        clearError: () => set({ error: null, status: null }),
        resetState: () => set(initialState),
      }),
      {
        name: 'user-store',
        partialize: (state) => ({
          users: state.users,
          currentUser: state.currentUser,
        }),
      }
    )
  )
)
