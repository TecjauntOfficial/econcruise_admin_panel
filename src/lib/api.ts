import axios from 'axios';
import { Company, Project,user, ApiResponse, PaginatedResponse, Stage, Activity, Task, Subtask } from '../types';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://54.66.226.7/api';

// Create axios instance with interceptors
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "multipart/form-data",
  },
});

// Request interceptor for auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Mock API functions (replace with real API endpoints)
export const companiesApi = {
  getAll: async (page = 1, limit = 10): Promise<PaginatedResponse<Company>> => {
    // Simulate API call with JSONPlaceholder
    // const response = await api.get(`/users?_page=${page}&_limit=${limit}`);
    const response = await api.get(`/company`);
    
    // Transform the data to match our Company interface
    const transformedData: Company[] = response.data.data;

    return {
      data: transformedData,
      total:transformedData.length , 
      page,
      limit,
      hasNext: page < 10,
      hasPrev: page > 1
    };
  },

  getById: async (id: string): Promise<ApiResponse<Company>> => {
    const response = await api.get(`/company/${id}`);
 
    
    const company: Company = response.data.data;

    return {
      data: company,
      message: 'Company retrieved successfully',
      success: true,
      // status: company.status,
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<Company>> => {
    const response = await api.post('/company', formData);
    return {
      data: response.data, 
      message: "Company created successfully",
      success: true,
    }
  },

  update: async (id: string, company: Partial<Company>): Promise<ApiResponse<Company>> => {
    const response = await api.post(`/company/update/${id}`, company);
    return {
      data: response.data,
      message: 'Company updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/company/${id}`);
    return {
      data: null,
      message: 'Company deleted successfully',
      success: true
    };
  }
};

export const projectsApi = {
  getByCompanyId: async (companyId: string): Promise<ApiResponse<Project[]>> => {
    // Simulate API call
    const response = await api.get(`/projects`);
    

    return {
      data: response.data,
      message: response.data.message,
      success: true
    };
  },

  getById: async (id: string): Promise<ApiResponse<Project>> => {
    const response = await api.get(`/projects/${id}`);
    const post = response.data;
  
    return {
      data: response.data,
      message: response.data.message,
      success: true
    };
  },

  create: async (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApiResponse<Project>> => {
    const response = await api.post('/projects', project);
    return {
      data: {
        ...project,
        id: response.data.id.toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      message: 'Project created successfully',
      success: true
    };
  },

  update: async (id: string, project: Partial<Project>): Promise<ApiResponse<Project>> => {
    const response = await api.post(`/projects/${id}`, project);
    return {
      data: { ...response.data, updatedAt: new Date().toISOString() },
      message: 'Project updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/projects/${id}`);
    return {
      data: null,
      message: 'Project deleted successfully',
      success: true
    };
  }
};

export const usersApi = {
  getAll: async (page = 1, limit = 10): Promise<PaginatedResponse<user>> => {
    // Simulate API call with JSONPlaceholder
    // const response = await api.get(`/users?_page=${page}&_limit=${limit}`);
    const response = await api.get(`/users`);
    
    // Transform the data to match our Company interface
    const transformedData: user[] = response.data.data;

    return {
      data: transformedData,
      total:transformedData.length , 
      page,
      limit,
      hasNext: page < 10,
      hasPrev: page > 1
    };
  },

  getById: async (id: string): Promise<ApiResponse<user>> => {
    const response = await api.get(`/user/${id}`);
 
    
    const company: user = response.data.data;

    return {
      data: company,
      message: response.data.message,
      success: true
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<user>> => {
    const response = await api.post('/users', formData);
    return {
      data: response.data, 
      message: response.data.message,
      success: true,
    }
  },

  update: async (id: string, user: Partial<user>): Promise<ApiResponse<user>> => {
    const response = await api.post(`/users/update/?${id}`, user);
    return {
      data: response.data,
      message: response.data.message,
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/users/${id}`);
    return {
      data: null,
      message: 'User deleted successfully',
      success: true
    };
  }
};

export const companyUsersApi = {
  // ✅ get all users for a company (no pagination)
  getAll: async (companyId: string): Promise<user[]> => {
    const response = await api.get(`/company/users/${companyId}`);
    // assuming your API returns { data: [...] }
    return response.data.data as user[];
  },

  // ✅ get single user by id
  getById: async (id: string): Promise<ApiResponse<user>> => {
    const response = await api.get(`/users/${id}`);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ create user
  create: async (formData: FormData): Promise<ApiResponse<user>> => {
    const response = await api.post(`/users`, formData);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ update user
  update: async (
    id: string,
    body: Partial<user> | FormData
  ): Promise<ApiResponse<user>> => {
    const response = await api.post(`/users/update/${id}`, body);
    return {
      data: response.data.data,
      message: response.data.message,
      status: response.status,
      success: true,
    };
  },

  // ✅ delete user
  delete: async (id: string): Promise<ApiResponse<void>> => {
    await api.delete(`/users/${id}`);
    return {
      data: undefined,
      message: "User deleted successfully",
      status: 200,
      success: true,
    };
  },
};

// Mock API functions (replace with real API endpoints)
export const stagesApi = {
  getAllStages: async (id?: string): Promise<ApiResponse<Stage[]>> => {
    const response = await api.get(`projects/${id}/stages`);
    
    // Transform the data to match our Stage interface
    const transformedData: Stage[] = response.data.data;

    return {
      data: transformedData,
      message: 'Stages retrieved successfully',
      success: true,
    };
  },

  getById: async (id: string): Promise<ApiResponse<Stage>> => {
    const response = await api.get(`/stages/${id}`);
    
    const stage: Stage = response.data.data;

    return {
      data: stage,
      message: 'Stage retrieved successfully',
      success: true,
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<Stage>> => {
    const response = await api.post('/stages', formData);
    return {
      data: response.data, 
      message: "Stage created successfully",
      success: true,
    }
  },

  update: async (id: string, stage: FormData | Partial<Stage>): Promise<ApiResponse<Stage>> => {
    const response = await api.post(`/stage/${id}`, stage);
    return {
      data: response.data,
      message: 'Stage updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/stages/${id}`);
    return {
      data: null,
      message: 'Stage deleted successfully',
      success: true
    };
  }
};

export const activitiesApi = {
  getAll: async (id?:string): Promise<ApiResponse<Activity[]>> => {
    const response = await api.get(`/stages/${id}/activities`);
    
    // Transform the data to match our Activity interface
    const transformedData: Activity[] = response.data.data;

    return {
      data: transformedData,
      message: 'Activities retrieved successfully',
      success: true,
    };
  },

  getById: async (id: string): Promise<ApiResponse<Activity>> => {
    const response = await api.get(`/activities/${id}`);
    
    const activity: Activity = response.data.data;

    return {
      data: activity,
      message: 'Activity retrieved successfully',
      success: true,
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<Activity>> => {
    const response = await api.post('/activity', formData);
    return {
      data: response.data,
      message: "Activity created successfully",
      success: true,
    };
  },

  update: async (id: string, activity: FormData | Partial<Activity>): Promise<ApiResponse<Activity>> => {
    const response = await api.post(`/activities/${id}`, activity);
    return {
      data: response.data,
      message: 'Activity updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/activities/${id}`);
    return {
      data: null,
      message: 'Activity deleted successfully',
      success: true
    };
  }
};

export const tasksApi = {
  getAll: async (id?:string): Promise<ApiResponse<Task[]>> => {
    const response = await api.get(`/activity/${id}/tasks`);
    
    const transformedData: Task[] = response.data.data;

    return {
      data: transformedData,
      message: 'Tasks retrieved successfully',
      success: true,
    };
  },

  getById: async (id: string): Promise<ApiResponse<Task>> => {
    const response = await api.get(`/tasks/${id}`);
    
    const task: Task = response.data.data;

    return {
      data: task,
      message: 'Task retrieved successfully',
      success: true,
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<Task>> => {
    const response = await api.post('/task', formData);
    return {
      data: response.data,
      message: "Task created successfully",
      success: true,
    };
  },

  update: async (id: string, task: FormData | Partial<Task>): Promise<ApiResponse<Task>> => {
    const response = await api.post(`/tasks/${id}`, task);
    return {
      data: response.data,
      message: 'Task updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/tasks/${id}`);
    return {
      data: null,
      message: 'Task deleted successfully',
      success: true
    };
  }
};

export const subtasksApi = {
  getAll: async (id?:string): Promise<ApiResponse<Subtask[]>> => {
    const response = await api.get(`/task/${id}/subtasks`);
    
    const transformedData: Subtask[] = response.data.data;

    return {
      data: transformedData,
      message: 'Subtasks retrieved successfully',
      success: true,
    };
  },

  getById: async (id: string): Promise<ApiResponse<Subtask>> => {
    const response = await api.get(`/subtasks/${id}`);
    
    const subtask: Subtask = response.data.data;

    return {
      data: subtask,
      message: 'Subtask retrieved successfully',
      success: true,
      
    };
  },

  create: async (formData: FormData): Promise<ApiResponse<Subtask>> => {
    const response = await api.post('/subtasks', formData);
    return {
      data: response.data,
      message: "Subtask created successfully",
      success: true,
    };
  },

  update: async (id: string, subtask: FormData | Partial<Subtask>): Promise<ApiResponse<Subtask>> => {
    const response = await api.post(`/subtasks/${id}`, subtask);
    return {
      data: response.data,
      message: 'Subtask updated successfully',
      success: true
    };
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/subtasks/${id}`);
    return {
      data: null,
      message: 'Subtask deleted successfully',
      success: true
    };
  }
};


