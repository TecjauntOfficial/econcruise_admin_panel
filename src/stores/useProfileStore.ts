import { create } from "zustand";
import { api } from "@/lib/api"; 
import { Profile } from "@/types/profile";
// import { Profile } from "@/types/profile"; // You may extract types from your original code

interface ProfileStore {
  profile: Profile | null;
  isEditing: boolean;
  loading: boolean;
  error: string | null;

  fetchProfile: () => Promise<void>;
  setEditing: (val: boolean) => void;

  updateProfile: (data: Partial<Profile>) => Promise<{ success?: string; error?: string }>;
  uploadProfilePhoto: (file: File) => Promise<{ success?: string; error?: string }>;
}

 const useProfileStore = create<ProfileStore>((set, get) => ({
  profile: null,
  isEditing: false,
  loading: false,
  error: null,

  setEditing: (val: boolean) => set({ isEditing: val }),

  fetchProfile: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get("/v1/user/profile"); // ✅ update to actual endpoint
      const profile: Profile = res.data?.data;
      set({ profile, loading: false });
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to load profile";
      set({ error: msg, loading: false });
    }
  },

  updateProfile: async (data: Partial<Profile>) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post("/v1/user/profile", data); // ✅ update to actual endpoint
      const updated: Profile = res.data?.data;
      set({ profile: updated, isEditing: false, loading: false });
      return { success: res.data?.message || "Profile updated successfully" };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to update profile";
      set({ error: msg, loading: false });
      return { error: msg };
    }
  },

  uploadProfilePhoto: async (file: File) => {
    set({ loading: true, error: null });
    try {
      const formData = new FormData();
      formData.append("photo_url", file);
      const res = await api.post("/v1/user/profile", formData); // ✅ update endpoint
      const updated: Profile = res.data?.data;
      set({ profile: updated, loading: false });
      return { success: res.data?.message || "Photo uploaded successfully" };
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to upload photo";
      set({ error: msg, loading: false });
      return { error: msg };
    }
  },
}));
export default useProfileStore