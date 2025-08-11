import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import type { AxiosError } from "axios"
// import { Holiday } from "@/lib/holidayApi's"
import { holidayApi, type Holiday, type ApiResponse } from "@/lib/holidayApi's"

type ApiErrorResponse = { message: string }

interface HolidayState {
  holidays: Holiday[]
  currentHoliday: Holiday | null
  loading: boolean
  error: string | null
  status: "loading" | "success" | "error" | null
}

interface HolidayActions {
  fetchHolidays: () => Promise<void>
  fetchHolidayById: (id: string) => Promise<void>
  createHoliday: (holiday: FormData | Partial<Holiday>) => Promise<ApiResponse<Holiday>>
  updateHoliday: (id: string, holiday: FormData | Partial<Holiday>) => Promise<ApiResponse<Holiday>>
  deleteHoliday: (id: string) => Promise<ApiResponse<void>>
  setCurrentHoliday: (holiday: Holiday | null) => void
  clearError: () => void
  resetState: () => void
}

const initialState: HolidayState = {
  holidays: [],
  currentHoliday: null,
  loading: false,
  error: null,
  status: null,
}

export const useHolidayStore = create<HolidayState & HolidayActions>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        fetchHolidays: async () => {
          set({ loading: true, error: null, status: "loading" })
          try {
            const holidays = await holidayApi.getAll()
            set({ holidays, loading: false, status: "success" })
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            set({
              error: axiosError?.response?.data?.message || "Failed to fetch holidays",
              loading: false,
              status: "error",
            })
          }
        },
        fetchHolidayById: async (id: string) => {
          set({ loading: true, error: null, status: "loading" })
          try {
            const res = await holidayApi.getById(id)
            set({ currentHoliday: res.data, loading: false, status: "success" })
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            set({
              error: axiosError?.response?.data?.message || "Failed to fetch holiday",
              loading: false,
              status: "error",
            })
          }
        },
        createHoliday: async (form: FormData | Partial<Holiday>) => {
          set({ loading: true, error: null, status: "loading" })
          try {
            const res = await holidayApi.create(form)
            if (res.success) {
              set((state) => ({
                holidays: [...state.holidays, res.data],
                loading: false,
                status: "success",
              }))
              return res
            } else {
              throw new Error(res.message || "Failed to create holiday")
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || "Failed to create holiday"
            set({ error: message, loading: false, status: "error" })
            throw new Error(message)
          }
        },
        updateHoliday: async (id, updatedData) => {
          set({ loading: true, error: null, status: "loading" })
          try {
            const res = await holidayApi.update(id, updatedData)
            if (res.success) {
              set((state) => ({
                holidays: state.holidays.map((h) => (h.id === id ? res.data : h)),
                currentHoliday: state.currentHoliday?.id === id ? res.data : state.currentHoliday,
                loading: false,
                status: "success",
              }))
              return res
            } else {
              throw new Error(res.message || "Failed to update holiday")
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || "Failed to update holiday"
            set({ error: message, loading: false, status: "error" })
            throw new Error(message)
          }
        },
        deleteHoliday: async (id) => {
          set({ loading: true, error: null, status: "loading" })
          try {
            const res = await holidayApi.delete(id)
            if (res.success) {
              set((state) => ({
                holidays: state.holidays.filter((h) => h.id !== id),
                currentHoliday: state.currentHoliday?.id === id ? null : state.currentHoliday,
                loading: false,
                status: "success",
              }))
              return res
            } else {
              throw new Error(res.message || "Failed to delete holiday")
            }
          } catch (err) {
            const axiosError = err as AxiosError<ApiErrorResponse>
            const message = axiosError?.response?.data?.message || "Failed to delete holiday"
            set({ error: message, loading: false, status: "error" })
            throw new Error(message)
          }
        },
        setCurrentHoliday: (holiday) => set({ currentHoliday: holiday }),
        clearError: () => set({ error: null, status: null }),
        resetState: () => set(initialState),
      }),
      {
        name: "holiday-store",
        partialize: (state) => ({
          holidays: state.holidays,
          currentHoliday: state.currentHoliday,
        }),
      },
    ),
  ),
)
