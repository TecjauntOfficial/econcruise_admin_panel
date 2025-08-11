export interface Person {
  id: number;
  name: string;
  date_of_birth: string;
  phone: string;
  ssn: string;
  photo_url: string | null;
  status: string;
  role: string;
  email_verified: number;
  email_verification_expires_at: string | null;
  email_verified_at: string;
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
}

export interface LoanRequest {
  id: number;
  borrower_id: number;
  amount: string;
  duration_days: number;
  deposit_amount: string;
  status: string;
  description: string;
  created_at: string | null;
  updated_at: string | null;
  expires_at: string | null;
  funded_at: string | null;
}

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
  funded_at: string;
  repaid_at: string | null;
  days_overdue: number;
  created_at: string | null;
  updated_at: string | null;
  borrower: Person;
  lender: Person;
  loan_request: LoanRequest;
}
