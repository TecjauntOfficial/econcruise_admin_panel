export interface Admin {
  id: string;
  avatar: string;
  name: string;
  email: string;
  // notifications: string;
}
export interface Company {
    id: string;
    name: string;
    description: string;
    image: string;
    email: string;
    phone: string;
    address: string;
    createdAt: string;
    projectCount?: number;
    website?: string;
  location?: string;
  status: string;
  code: number;
  admin: Admin;
  employee_count:string
  }
  
  export interface Project {
    id: string;
    name: string;
    description: string;
    status: 'active' | 'completed' | 'on-hold' | 'cancelled';
    companyId: string;
    createdAt: string;
    updatedAt: string;
    budget: number;
    progress: number;
    teamSize: number;
    deadline: string;
}
export interface user {
  id: string;
  name: string;
  email: string;
  role_id: number;
  company_id: number;
  }
  
// Base Stage interface
export interface Stage {
  id: string;
  name: string;
  description?: string;
  order: number;
  color?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}
// Priority levels
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

// Status options
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  REVIEW = 'review',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// Activity Types
export interface Activity {
  id: string;
  title: string;
  description?: string;
  stageId: string;
  priority: Priority;
  status: TaskStatus;
  startDate?: string;
  endDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  attachments?: string[];
  isActive: boolean;
}
// Task Types
export interface Task {
  id: string;
  title: string;
  description?: string;
  activityId: string;
  priority: Priority;
  status: TaskStatus;
  startDate?: string;
  endDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  attachments?: string[];
  isActive: boolean;
  order: number;
}

// Subtask Types
export interface Subtask {
  id: string;
  title: string;
  description?: string;
  taskId: string;
  priority: Priority;
  status: TaskStatus;
  startDate?: string;
  endDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  attachments?: string[];
  isActive: boolean;
  order: number;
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
  