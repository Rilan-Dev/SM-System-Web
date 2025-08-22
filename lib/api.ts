import axios from "axios";
import type {
  User,
  Student,
  Teacher,
  Class,
  Section,
  AcademicYear,
  Attendance,
  Payment,
  MedicalRecord,
  LoginCredentials,
  AuthResponse,
  StudentFilters,
  TeacherFilters,
  AttendanceFilters,
  PaymentFilters,
  PaginatedResponse,
  TeacherCreateData,
  TeacherUpdateData,
} from "@/types";
import { TeacherData } from "./validations";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Generic API response type
interface ApiResponse<T> {
  data: {
    results: T[];
    count: number;
    next?: string;
    previous?: string;
  };
}

interface SingleApiResponse<T> {
  data: T;
}

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${api.defaults.baseURL}/auth/token/refresh/`,
            {
              refresh: refreshToken,
            }
          );

          const { access } = response.data;
          localStorage.setItem("access_token", access);

          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          // window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>("/auth/login/", credentials),

  logout: () => api.post("/auth/logout/"),

  refreshToken: (refresh: string) =>
    api.post("/auth/token/refresh/", { refresh }),

  getProfile: () => api.get<User>("/auth/profile/"),
};

// Students API
export const studentsApi = {
  getAll: (filters?: StudentFilters) =>
    api.get<PaginatedResponse<Student>>("/students/students/", {
      params: filters,
    }),

  getById: (id: number) => api.get<Student>(`/students/students/${id}/`),

  create: (data: Partial<Student>) =>
    api.post<Student>("/students/students/", data),

  update: (id: number, data: Partial<Student>) =>
    api.patch<Student>(`/students/students/${id}/`, data),

  delete: (id: number) => api.delete(`/students/students/${id}/`),
};

// Teachers API - Updated to match Django endpoints
export const teachersApi = {
  getAll: (filters?: TeacherFilters) =>
    api.get<PaginatedResponse<Teacher>>("/teachers/teachers/", {
      params: filters,
    }),

  getById: (id: number) => api.get<Teacher>(`/teachers/teachers/${id}/`),

  create: (data: TeacherData) => api.post<Teacher>("/teachers/teachers/", data),

  update: (id: number, data: TeacherUpdateData) =>
    api.patch<Teacher>(`/teachers/teachers/${id}/`, data),

  delete: (id: number) => api.delete(`/teachers/teachers/${id}/`),
};

// Classes API
export const classesApi = {
  getAll: () => api.get<PaginatedResponse<Class>>("/classes/classes/"),

  getById: (id: number) => api.get<Class>(`/classes/classes/${id}/`),

  create: (data: Partial<Class>) => api.post<Class>("/classes/classes/", data),

  update: (id: number, data: Partial<Class>) =>
    api.patch<Class>(`/classes/classes/${id}/`, data),

  delete: (id: number) => api.delete(`/classes/classes/${id}/`),

  getSections: (classId: number) =>
    api.get<PaginatedResponse<Section>>(
      `/classes/classes/${classId}/sections/`
    ),
};

// Sections API
export const sectionsApi = {
  getAll: () => api.get<PaginatedResponse<Section>>("/classes/sections/"),

  getById: (id: number) => api.get<Section>(`/classes/sections/${id}/`),

  create: (data: Partial<Section>) =>
    api.post<Section>("/classes/sections/", data),

  update: (id: number, data: Partial<Section>) =>
    api.patch<Section>(`/classes/sections/${id}/`, data),

  delete: (id: number) => api.delete(`/classes/sections/${id}/`),
};

// Academic Years API
export const academicYearsApi = {
  getAll: () => api.get<PaginatedResponse<AcademicYear>>("/academic-years/"),

  getCurrent: () => api.get<AcademicYear>("/academic-years/current/"),

  create: (data: Partial<AcademicYear>) =>
    api.post<AcademicYear>("/academic-years/", data),

  update: (id: number, data: Partial<AcademicYear>) =>
    api.patch<AcademicYear>(`/academic-years/${id}/`, data),
};

// Attendance API
export const attendanceApi = {
  getAll: (params?: any): Promise<ApiResponse<any>> =>
    api.get("/attendance/attendance/", { params }),

  getById: (id: number): Promise<SingleApiResponse<any>> =>
    api.get(`/attendance/attendance/${id}/`),

  create: (data: any): Promise<SingleApiResponse<any>> =>
    api.post("/attendance/attendance/", data),

  update: (id: number, data: any): Promise<SingleApiResponse<any>> =>
    api.put(`/attendance/attendance/${id}/`, data),

  delete: (id: number): Promise<void> =>
    api.delete(`/attendance/attendance/${id}/`),

  // New endpoints for improved attendance functionality
  getStudentsByFilter: (
    classId: number,
    sectionId: number
  ): Promise<ApiResponse<any>> =>
    api.get(
      `/attendance/attendance/students-by-filter/?class_id=${classId}&section_id=${sectionId}`
    ),

  getAllTeachers: (): Promise<ApiResponse<any>> =>
    api.get("/attendance/attendance/all-teachers/"),

  bulkCreate: (data: {
    date: string;
    attendance_data: Array<{
      user_id: number;
      status: string;
      remarks?: string;
    }>;
    user_type: string;
  }): Promise<SingleApiResponse<any>> =>
    api.post("/attendance/bulk-attendance/", data),

  getAttendanceSummary: (params?: any): Promise<ApiResponse<any>> =>
    api.get("/attendance/attendance-summary/", { params }),

  getReports: (params?: any): Promise<ApiResponse<any>> =>
    api.get("/attendance/reports/", { params }),

  getStudentAttendance: (studentId: number): Promise<ApiResponse<any>> =>
    api.get(`/attendance/student-attendance/${studentId}/`),
};

// Payments API
export const paymentsApi = {
  getAll: (filters?: PaymentFilters) =>
    api.get<PaginatedResponse<Payment>>("/payments/", { params: filters }),

  getById: (id: number) => api.get<Payment>(`/payments/${id}/`),

  create: (data: Partial<Payment>) => api.post<Payment>("/payments/", data),

  update: (id: number, data: Partial<Payment>) =>
    api.patch<Payment>(`/payments/${id}/`, data),

  getStudentPayments: (studentId: number) =>
    api.get<PaginatedResponse<Payment>>(`/students/${studentId}/payments/`),
};

// Medical API
export const medicalApi = {
  getRecords: (studentId?: number) =>
    api.get<PaginatedResponse<MedicalRecord>>("/medical-records/", {
      params: studentId ? { student: studentId } : {},
    }),

  createRecord: (data: Partial<MedicalRecord>) =>
    api.post<MedicalRecord>("/medical-records/", data),

  updateRecord: (id: number, data: Partial<MedicalRecord>) =>
    api.patch<MedicalRecord>(`/medical-records/${id}/`, data),

  getEmergencyContacts: (studentId: number) =>
    api.get(`/students/${studentId}/emergency-contacts/`),

  getHealthCheckups: (studentId: number) =>
    api.get(`/students/${studentId}/health-checkups/`),
};

// Reports API
export const reportsApi = {
  getDashboardStats: () => api.get("/reports/dashboard/stats/"),

  getDashboardAnalytics: (days?: number) =>
    api.get("/reports/dashboard/analytics/", { params: days ? { days } : {} }),

  getRecentActivity: (limit?: number) =>
    api.get("/reports/dashboard/recent-activity/", {
      params: limit ? { limit } : {},
    }),

  getAlerts: () => api.get("/reports/dashboard/alerts/"),

  generateReport: (data: {
    report_type: string;
    title?: string;
    parameters?: any;
  }) => api.post("/reports/generate/", data),

  getReports: () => api.get("/reports/"),

  getStudentPerformance: () => api.get("/reports/student_performance/"),
};

export default api;
