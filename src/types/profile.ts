// types/profile.ts
export interface UserProfile {
  created_at: string;
  credit_score: number;
  defaulted_loans: number;
  id: number;
  is_borrower: boolean;
  is_lender: boolean;
  successful_loans: number;
  total_borrowed: string;
  total_deposit: string;
  total_lent: string;
  trust_limit: string;
  updated_at: string;
  user_id: number;
  wallet_balance: string;
}

export interface Profile {
  date_of_birth: string;
  email: string;
  id: number;
  last_login_at: string;
  name: string;
  phone: string;
  photo_url: string | null;
  profile: UserProfile;
  role: string;
  status: string;
}
