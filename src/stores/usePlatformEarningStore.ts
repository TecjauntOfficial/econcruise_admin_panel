import { api } from "@/lib/api"
import { create } from "zustand"

export interface Borrower {
  id: number
  name: string
  email: string
  profile_picture: string | null
}

export interface Lender {
  id: number
  name: string
  email: string
  profile_picture: string | null
}

export interface LoanData {
  loan_id: number
  borrower: Borrower
  lender: Lender
  type:string
  principal_amount: string
  insurance_fee: string
  late_fee: string
  ccd_fee: string
  status: string
  due_date: string
  days_overdue: number
  created_at: string
}

export interface PlatformEarnings {
  total_earnings: number
  breakdown: {
    insurance_fees: string
    late_fees: string
    ccd_charges: string
  }
}

export interface TimeBasedEarnings {
  insurance_fees: {
    total: string
    last_month: string
    last_week: string
  }
  late_fees: {
    total: string
    last_month: string
    last_week: string
  }
  ccd_charges: {
    total: string
    last_month: string
    last_week: string
  }
}

export interface Pagination {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number
  to: number
}

export interface ApiResponse {
  platform_earnings: PlatformEarnings
  time_based_earnings: TimeBasedEarnings
  filter_applied: string
  filtered_data: {
    data: LoanData[]
    pagination: Pagination
  }
}

interface PlatformEarningState {
  // Data
  platformEarnings: PlatformEarnings | null
  timeBasedEarnings: TimeBasedEarnings | null
  loanData: LoanData[]
  pagination: Pagination | null

  // UI State
  activeTab: string
  currentPage: number
  isLoading: boolean
  error: string | null
  searchQuery: string

  // Actions
  fetchPlatformData: (filter?: string, page?: number) => Promise<void>
  setActiveTab: (tab: string) => void
  setCurrentPage: (page: number) => void
  setSearchQuery: (query: string) => void
  deleteLoan: (loanId: number) => Promise<void>
  clearError: () => void
}

export const usePlatformEarningStore = create<PlatformEarningState>((set, get) => ({
  // Initial state
  platformEarnings: null,
  timeBasedEarnings: null,
  loanData: [],
  pagination: null,
  activeTab: "Total Deposits",
  currentPage: 1,
  isLoading: false,
  error: null,
  searchQuery: "",

  // Actions
 fetchPlatformData: async (filter = "all", page = 1) => {
  set({ isLoading: true, error: null });

  try {
    const { data } = await api.get(`/v1/admin/platform-earnings`, {
    //   params: { filter, page },
    });

    const { platform_earnings, time_based_earnings, filtered_data } = data.data;

    set({
      platformEarnings: platform_earnings,
      timeBasedEarnings: time_based_earnings,
      loanData: filtered_data.data,
      pagination: filtered_data.pagination,
      isLoading: false,
    });
  } catch (err) {
    set({
      error: err instanceof Error ? err.message : "An error occurred",
      isLoading: false,
    });
  }
},


  setActiveTab: (tab: string) => {
    set({ activeTab: tab, currentPage: 1 })
    // Fetch data based on the new tab
    const filterMap: Record<string, string> = {
      "Total Deposits": "all",
      "Insurance Income": "insurance",
      "Late Payment Fees": "late_fees",
      "CCD Charges": "ccd_charges",
    }
    get().fetchPlatformData(filterMap[tab] || "all", 1)
  },

  setCurrentPage: (page: number) => {
    set({ currentPage: page })
    const { activeTab } = get()
    const filterMap: Record<string, string> = {
      "Total Deposits": "all",
      "Insurance Income": "insurance",
      "Late Payment Fees": "late_fees",
      "CCD Charges": "ccd_charges",
    }
    get().fetchPlatformData(filterMap[activeTab] || "all", page)
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query })
  },

  deleteLoan: async (loanId: number) => {
    set({ isLoading: true, error: null })

    try {
      const response = await fetch(`/api/loans/${loanId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete loan")
      }

      // Remove the loan from the current data
      const { loanData } = get()
      const updatedData = loanData.filter((loan) => loan.loan_id !== loanId)

      set({
        loanData: updatedData,
        isLoading: false,
      })

      // Refresh the data
      get().fetchPlatformData()
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to delete loan",
        isLoading: false,
      })
    }
  },

  clearError: () => set({ error: null }),
}))
