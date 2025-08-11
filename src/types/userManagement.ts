export interface Loan {
  id: number;
  loan_request_id: number;
  borrower_id: number;
  lender_id: number;
  principal_amount: string;
  deposit_amount: string;
  duration_days: number;
  due_date: string;
  status: string;
  insurance_purchased: boolean;
  insurance_fee: string;
  repayment_amount: string;
  late_fee: string;
  ccd_fee: string;
  funded_at: string | null;
  repaid_at: string | null;
  days_overdue: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface Profile {
  id: number;
  user_id: number;
  credit_score: number;
  trust_limit: string;
  total_deposit: string;
  successful_loans: number;
  defaulted_loans: number;
  total_borrowed: string;
  total_lent: string;
  wallet_balance: string;
  is_borrower: boolean;
  is_lender: boolean;
  created_at: string;
  updated_at: string;
  src:{}
}

export interface User {
  id: number;
  name: string;
  date_of_birth: string;
  phone: string;
  ssn: string;
  photo_url: string | null;
  status?:string | "approved" | "pending" | "rejected" | "locked";
  role: string;
  email_verified: number;
  email: string;
  created_at: string;
  updated_at: string;
  last_login_at: string;
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
  lock_reason: string | null;
  locked_by: number | null;
  locked_at: string | null;
  avatar?: string;
  registeredOn: string;
  borrowed_loans: Loan[];
  lent_loans: Loan[];

}
