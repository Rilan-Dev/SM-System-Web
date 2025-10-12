import axios from "axios";
import Cookies from "js-cookie";
import type {
  User,
  Student,
  Teacher,
  Principal,
  Class,
  Section,
  Attendance,
  Payment,
  FeeStructure,
  PaymentSummaryItem,
  // Exams Types
  EvaluationType,
  Marklist,
  StudentMark,
  MarkHistory,
  MedicalRecord,
  LoginCredentials,
  AuthResponse,
  PaginatedResponse,
  AcademicYear,
  AcademicYearCreateData,
  AcademicYearUpdateData,
  ClassCreateData,
  ClassUpdateData,
  SectionCreateData,
  SectionUpdateData,
} from "@/types";

// Create axios instance
const api = axios.create({
  baseURL:
    process.env.NODE_ENV === "production" ?
      process.env.NEXT_PUBLIC_API_URL || "http://103.180.237.46:8000/api"
      : "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor → attach access token from cookies
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor → handle token refresh via cookies
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = Cookies.get("refresh_token");
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${api.defaults.baseURL}/auth/token/refresh/`,
            { refresh: refreshToken },
            { headers: { "Content-Type": "application/json" } }
          );

          const { access } = response.data;
          // Update cookie with new access token
          Cookies.set("access_token", access, {
            secure: true,
            sameSite: "strict",
          });

          // Retry original request
          return api(originalRequest);
        } catch (refreshError) {
          Cookies.remove("access_token");
          Cookies.remove("refresh_token");
          window.location.href = "/login";
        }
      } else {
        Cookies.remove("access_token");
        Cookies.remove("refresh_token");
        window.location.href = "/login";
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

  getProfile: () => api.get<User>("/auth/users/profile/"),
};

// Students API
export const studentsApi = {
  getAll: (params?: any) =>
    api.get<Student[]>("/students/students/", { params }),

  getById: (id: number) => api.get<Student>(`/students/students/${id}/`),

  create: (data: any) => api.post<Student>("/students/students/", data),

  update: (id: number, data: any) =>
    api.patch<Student>(`/students/students/${id}/`, data),

  delete: (id: number) => api.delete(`/students/students/${id}/`),

  getMyProfile: () => api.get("/students/students/my_profile/"),
};

// Teachers API
export const teachersApi = {
  getAll: (params?: any) =>
    api.get<PaginatedResponse<Teacher>>("/teachers/teachers/", { params }),

  getById: (id: number) => api.get<Teacher>(`/teachers/teachers/${id}/`),

  create: (data: any) => api.post<Teacher>("/teachers/teachers/", data),

  update: (id: number, data: any) =>
    api.patch<Teacher>(`/teachers/teachers/${id}/`, data),

  delete: (id: number) => api.delete(`/teachers/teachers/${id}/`),
};

// Principal API
export const principalApi = {
  getAll: (params?: any) =>
    api.get<PaginatedResponse<Principal>>("/principal/principal/", { params }),

  getById: (id: number) => api.get<Principal>(`/principal/principal/${id}/`),

  create: (data: any) => api.post<Principal>("/principal/principal/", data),

  update: (id: number, data: any) =>
    api.put<Principal>(`/principal/principal/${id}/`, data),

  partialUpdate: (id: number, data: any) =>
    api.patch<Principal>(`/principal/principal/${id}/`, data),

  delete: (id: number) => api.delete(`/principal/principal/${id}/`),

  getMyProfile: () => api.get("/principal/principal/my_profile/"),
};

const fetchAcademicYears = (params?: any) =>
  api.get<PaginatedResponse<AcademicYear>>("/classes/academic-years/", {
    params,
  });

export const academicsApi = {
  // Academic Years
  getAll: fetchAcademicYears,
  getAllAcademicYears: fetchAcademicYears,
  getAcademicYearById: (id: number) =>
    api.get<AcademicYear>(`/classes/academic-years/${id}/`),

  createAcademicYear: (data: AcademicYearCreateData) =>
    api.post<AcademicYear>("/classes/academic-years/", data),

  updateAcademicYear: (id: number, data: AcademicYearUpdateData) =>
    api.patch<AcademicYear>(`/classes/academic-years/${id}/`, data),

  deleteAcademicYear: (id: number) =>
    api.delete(`/classes/academic-years/${id}/`),
};

// Classes API
export const classesApi = {
  getAll: (params?: any) =>
    api.get<Class[]>("/classes/classes/", { params }),

  getById: (id: number) => api.get<Class>(`/classes/classes/${id}/`),

  create: (data: any) => api.post<Class>("/classes/classes/", data),

  update: (id: number, data: ClassUpdateData) =>
    api.patch<Class>(`/classes/classes/${id}/`, data),

  delete: (id: number) => api.delete(`/classes/classes/${id}/`),

  getSections: (classId: number, params?: any) =>
    api.get<Section[]>(
      `/classes/classes/${classId}/sections/`,
      { params }
    ),
};

// Sections API
export const sectionsApi = {
  getAll: (params?: any) =>
    api.get<PaginatedResponse<Section>>("/classes/sections/", { params }),

  getById: (id: number) => api.get<Section>(`/classes/sections/${id}/`),

  create: (data: SectionCreateData) =>
    api.post<Section>("/classes/sections/", data),

  update: (id: number, data: SectionUpdateData) =>
    api.patch<Section>(`/classes/sections/${id}/`, data),

  delete: (id: number) => api.delete(`/classes/sections/${id}/`),
};

// Attendance API
export const attendanceApi = {
  getAll: (params?: any) =>
    api.get<PaginatedResponse<Attendance>>("/attendance/attendance/", {
      params,
    }),

  getById: (id: number) => api.get<Attendance>(`/attendance/attendance/${id}/`),

  create: (data: any) => api.post<Attendance>("/attendance/attendance/", data),

  update: (id: number, data: any) =>
    api.put<Attendance>(`/attendance/attendance/${id}/`, data),

  delete: (id: number) => api.delete(`/attendance/attendance/${id}/`),

  getStudentsByFilter: (classId: number, sectionId: number) =>
    api.get(
      `/attendance/attendance/students-by-filter/?class_id=${classId}&section_id=${sectionId}`
    ),

  getAllTeachers: () => api.get("/attendance/attendance/all-teachers/"),

  bulkCreate: (data: {
    date: string;
    attendance_data: Array<{
      user_id: number;
      status: string;
      remarks?: string;
    }>;
    user_type: string;
  }) => api.post("/attendance/bulk-attendance/", data),

  getAttendanceSummary: (params?: any) =>
    api.get("/attendance/attendance-summary/", { params }),


  getStudentAttendance: (studentId: number) =>
    api.get(`/attendance/student-attendance/${studentId}/`),

  getReports: (params?: any) => api.get("/attendance/reports/", { params }),

  getAnalytics: (params?: any) => api.get("/attendance/analytics/", { params }),

  getSummary: (params?: any) => api.get("/attendance/attendance-summary/", { params }),
};

// Finance API
export const financeApi = {
  getPayments: (params?: any) =>
    api.get<PaginatedResponse<Payment>>("/finance/payments/", { params }),

  getPaymentById: (id: number) => api.get<Payment>(`/finance/payments/${id}/`),

  createPayment: (data: any) => api.post<Payment>("/finance/payments/", data),

  updatePayment: (id: number, data: any) =>
    api.patch<Payment>(`/finance/payments/${id}/`, data),

  deletePayment: (id: number) => api.delete(`/finance/payments/${id}/`),

  getFees: (params?: any) =>
    api.get<PaginatedResponse<FeeStructure>>("/finance/fees/", { params }),

  createFee: (data: Partial<FeeStructure>) =>
    api.post<FeeStructure>("/finance/fees/", data),

  updateFee: (id: number, data: Partial<FeeStructure>) =>
    api.patch<FeeStructure>(`/finance/fees/${id}/`, data),

  deleteFee: (id: number) => api.delete(`/finance/fees/${id}/`),

  getStudentPayments: (studentId: number, academicYearId: number) =>
    api.get<PaymentSummaryItem[]>("/finance/payments/student-summary/", {
      params: {
        student_id: studentId,
        academic_year: academicYearId,
      },
    }),

  recordPayment: (
    paymentId: number,
    data: {
      amount: number;
      payment_method: "cash" | "bank_transfer" | "cheque" | "online";
      payment_date?: string;
      transaction_id?: string;
    }
  ) => api.post(`/finance/payments/${paymentId}/record-payment/`, data),

  bulkRecordPayment: (data: {
    student: number;
    academic_year: number;
    allocations: Array<{
      payment: number;
      amount: number;
      payment_method?: "cash" | "bank_transfer" | "cheque" | "online";
      payment_date?: string;
      transaction_id?: string;
      receipt_number?: string;
    }>;
    payment_method?: "cash" | "bank_transfer" | "cheque" | "online";
    payment_date?: string;
    transaction_id?: string;
  }) => api.post("/finance/payments/bulk-record/", data),
};

// Medical API
export const medicalApi = {
  getRecords: (params?: any) =>
    api.get<PaginatedResponse<MedicalRecord>>("/medical/records/", { params }),

  getRecordById: (id: number) =>
    api.get<MedicalRecord>(`/medical/records/${id}/`),

  createRecord: (data: any) =>
    api.post<MedicalRecord>("/medical/records/", data),

  updateRecord: (id: number, data: any) =>
    api.patch<MedicalRecord>(`/medical/records/${id}/`, data),

  deleteRecord: (id: number) => api.delete(`/medical/records/${id}/`),

  getHealthCheckups: (params?: any) =>
    api.get("/medical/health-checkups/", { params }),

  createHealthCheckup: (data: any) =>
    api.post("/medical/health-checkups/", data),

  getEmergencyContacts: (params?: any) =>
    api.get("/medical/emergency-contacts/", { params }),

  createEmergencyContact: (data: any) =>
    api.post("/medical/emergency-contacts/", data),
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
  // Marks analytics: averages and top performers
  getMarksAnalytics: () => api.get("/reports/marks-analytics/"),
};

// Messages API
// services/api.ts
export const messagesApi = {
  getMessages: (params?: any) => api.get("/messaging/messages/", { params }),

  getMyMessages: () => api.get("/messaging/messages/my-messages/"),

  sendMessage: (data: any) => api.post("/messaging/messages/", data),

  sendBulkMessage: (data: any) =>
    api.post("/messaging/messages/send-bulk/", data),

  markAsRead: (id: number) => api.put(`/messaging/messages/mark-read/${id}/`),

  getNotifications: () => api.get("/messaging/notifications/"),

  markAllNotificationsRead: () =>
    api.put("/messaging/notifications/mark-all-read/"),

  getMessageTemplates: () => api.get("/messaging/message-templates/"),

  createMessageTemplate: (data: any) =>
    api.post("/messaging/message-templates/", data),

  updateMessageTemplate: (id: number, data: any) =>
    api.put(`/messaging/message-templates/${id}/`, data),

  deleteMessageTemplate: (id: number) =>
    api.delete(`/messaging/message-templates/${id}/`),
};

// Leave API
export const leaveApi = {
  getLeaveRequests: (params?: any) =>
    api.get("/leave/leave-requests/", { params }),

  getMyLeaveRequests: () => api.get("/leave/leave-requests/my-requests/"),

  createLeaveRequest: (data: any) => api.post("/leave/leave-requests/", data),

  updateLeaveRequest: (id: number, data: any) =>
    api.patch(`/leave/leave-requests/${id}/`, data),

  approveLeave: (id: number) =>
    api.post(`/leave/leave-requests/approve/${id}/`),

  rejectLeave: (id: number) => api.post(`/leave/leave-requests/reject/${id}/`),

  getLeaveBalance: () => api.get("/leave/leave-balance/"),
};

// Files API
export const filesApi = {
  getFiles: (params?: any) => api.get("/files/files/", { params }),

  getSharedFiles: () => api.get("/files/files/shared-with-me/"),

  uploadFile: (data: FormData) =>
    api.post("/files/files/", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),

  downloadFile: (id: number) => api.get(`/files/files/download/${id}/`),

  deleteFile: (id: number) => api.delete(`/files/files/${id}/`),
};

// Exams API
export const examsApi = {
  // Evaluation Types
  getEvaluationTypes: (params?: any) =>
    api.get<PaginatedResponse<EvaluationType>>("/exams/evaluation-types/", { params }),

  createEvaluationType: (data: { name: string; description?: string }) =>
    api.post<EvaluationType>("/exams/evaluation-types/", data),

  // Marklists
  getMarklists: (params?: any) =>
    api.get<PaginatedResponse<Marklist>>("/exams/marklists/", { params }),

  getMarklistById: (id: number) =>
    api.get<Marklist>(`/exams/marklists/${id}/`),

  createMarklist: (data: {
    evaluation_type: number;
    academic_year: number;
    class_id: number;
    section_id: number;
    subject_name: string;
    created_by?: number;
  }) => api.post<Marklist>("/exams/marklists/", data),

  // List marks in a marklist
  getMarklistStudents: (marklistId: number, params?: any) =>
    api.get<PaginatedResponse<StudentMark>>(`/exams/marklists/${marklistId}/students/`, { params }),

  // Bulk upload student marks
  bulkUploadMarks: (
    marklistId: number,
    data: { entries: Array<{ student: number; marks_obtained: number; remarks?: string }> }
  ) => api.post(`/exams/marklists/${marklistId}/bulk_upload/`, data),

  // Approve marklist (principal/admin)
  approveMarklist: (marklistId: number) =>
    api.post(`/exams/marklists/${marklistId}/approve/`),

  // Student marks (list/create)
  getStudentMarks: (params?: { marklist?: number; student?: number }) =>
    api.get<PaginatedResponse<StudentMark>>("/exams/student-marks/", { params }),

  createStudentMark: (data: { marklist: number; student: number; marks_obtained: number; remarks?: string }) =>
    api.post<StudentMark>("/exams/student-marks/", data),

  // Mark histories
  getMarkHistories: (params?: any) =>
    api.get<PaginatedResponse<MarkHistory>>("/exams/mark-histories/", { params }),
};

export default api;
