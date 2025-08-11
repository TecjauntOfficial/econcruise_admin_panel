import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { AxiosError } from "axios";
import { Company } from "../types";
import { companiesApi } from "../lib/api";

type ApiErrorResponse = { message?: string };

interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface CompanyState {
  companies: Company[];
  currentCompany: Company | null;
  loading: boolean;
  error: string | null;
  status: string | null;
  pagination: Pagination;
}

interface CompanyActions {
  fetchCompanies: (page?: number, limit?: number) => Promise<void>;
  fetchCompanyById: (id: string) => Promise<void>;
  createCompany: (company: FormData) => Promise<any>;
  updateCompany: (id: string, company: FormData | Partial<Company>) => Promise<any>;
  deleteCompany: (id: string) => Promise<any>;
  setCurrentCompany: (company: Company | null) => void;
  clearError: () => void;
  resetState: () => void;
}

const initialState: CompanyState = {
  companies: [],
  currentCompany: null,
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
};

// ✅ DRY helper for API error
function getErrorMessage(err: unknown, fallback = "Something went wrong") {
  return (
    (err as AxiosError<ApiErrorResponse>)?.response?.data?.message || fallback
  );
}

export const useCompanyStore = create<CompanyState & CompanyActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        async fetchCompanies(page = 1, limit = 10) {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companiesApi.getAll(page, limit);
            set({
              companies: res.data.data || res.data,
              pagination: {
                page: res.data.page ?? page,
                limit: res.data.limit ?? limit,
                total: res.data.total ?? 0,
                hasNext: res.data.hasNext ?? false,
                hasPrev: res.data.hasPrev ?? false,
              },
              loading: false,
              status: "success",
            });
          } catch (err) {
            set({ error: getErrorMessage(err, "Failed to fetch companies"), loading: false, status: "error" });
          }
        },

        async fetchCompanyById(id) {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companiesApi.getById(id);
            set({ currentCompany: res.data, loading: false, status: "success" });
          } catch (err) {
            set({ error: getErrorMessage(err, "Failed to fetch company"), loading: false, status: "error" });
          }
        },

        async createCompany(company) {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companiesApi.create(company);
            set(state => ({
              companies: [...state.companies, res.data],
              loading: false,
              status: "success",
            }));
            return res;
          } catch (err) {
            const msg = getErrorMessage(err, "Failed to create company");
            set({ error: msg, loading: false, status: "error" });
            throw new Error(msg);
          }
        },

        async updateCompany(id, company) {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companiesApi.update(id, company);
            set(state => ({
              companies: state.companies.map(c => (c.id === id ? res.data : c)),
              currentCompany: state.currentCompany?.id === id ? res.data : state.currentCompany,
              loading: false,
              status: "success",
            }));
            return res;
          } catch (err) {
            const msg = getErrorMessage(err, "Failed to update company");
            set({ error: msg, loading: false, status: "error" });
            throw new Error(msg);
          }
        },

        async deleteCompany(id) {
          set({ loading: true, error: null, status: "loading" });
          try {
            const res = await companiesApi.delete(id);
            set(state => ({
              companies: state.companies.filter(c => c.id !== id),
              currentCompany: state.currentCompany?.id === id ? null : state.currentCompany,
              loading: false,
              status: "success",
            }));
            return res;
          } catch (err) {
            const msg = getErrorMessage(err, "Failed to delete company");
            set({ error: msg, loading: false, status: "error" });
            throw new Error(msg);
          }
        },

        setCurrentCompany(company) {
          set({ currentCompany: company });
        },

        clearError() {
          set({ error: null, status: null });
        },

        resetState() {
          set(initialState);
        },
      }),
      {
        name: "company-store",
        partialize: state => ({
          companies: state.companies,
          currentCompany: state.currentCompany,
        }),
      }
    )
  )
);
