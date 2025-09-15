export interface Admin {
  id: string;
  avatar: string;
  name: string;
  email: string;
  // notifications: string;
}
  export interface user {
  id: string;
  name: string;
  email: string;
  role_id: number;
  company_id: number;
  }

  export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
    status?: number;
    code?: number;
  }
  
  export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    hasNext: boolean;
    hasPrev: boolean;
  }
  