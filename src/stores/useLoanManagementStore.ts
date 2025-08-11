import { create } from "zustand";
import { api } from "@/lib/api";
import { Loan } from "@/types/loanManagement";
// import { Loan } from "@/types/loan";

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface LoanStore {
    loans: Loan[];
    pagination: PaginationMeta | null;
    loading: boolean;
    error: string | null;

    fetchLoans: (page?: number) => Promise<void>;
    getLoanById: (id: number) => Promise<Loan | null>;
    deleteLoan: (id: number) => Promise<{ success?: string; error?: string }>;
}

export const useLoanStore = create<LoanStore>((set, get) => ({
    loans: [],
    pagination: null,
    loading: false,
    error: null,

    fetchLoans: async (page = 1) => {
        set({ loading: true, error: null });
        try {
            const res = await api.get(`/v1/admin/loans?page=${page}`);
            const loans: Loan[] = res.data?.data || [];
            const pagination: PaginationMeta = res.data?.meta?.pagination || null;
            set({ loans, pagination, loading: false });
        } catch (err: any) {
            set({
                error: err.response?.data?.message || err.message || "Failed to fetch loans",
                loading: false,
            });
        }
    },

    getLoanById: async (id: number) => {
        try {
            const res = await api.get(`/v1/admin/loans/${id}`);
            return res.data?.data as Loan;
        } catch (err) {
            console.error("Get loan by ID failed:", err);
            return null;
        }
    },

    deleteLoan: async (id: number) => {
        try {
            const res = await api.delete(`/v1/admin/loans/${id}`);
            const message = res.data?.message || "Loan deleted successfully";
            const filtered = get().loans.filter((loan) => loan.id !== id);
            set({ loans: filtered });
            return { success: message };
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message || "Failed to delete loan";
            set({ error: msg });
            return { error: msg };
        }
    },
}));
