import axios from "axios"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem("refresh_token")
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken,
          })

          const { access } = response.data
          localStorage.setItem("access_token", access)

          // Retry the original request
          originalRequest.headers.Authorization = `Bearer ${access}`
          return api(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        window.location.href = "/login"
      }
    }

    return Promise.reject(error)
  },
)

// Auth API
export const authApi = {
  login: async (credentials: { username: string; password: string }) => {
    const response = await api.post("/auth/login/", credentials)
    return response
  },
  logout: async () => {
    const refreshToken = localStorage.getItem("refresh_token")
    if (refreshToken) {
      await api.post("/auth/logout/", { refresh: refreshToken })
    }
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
  },
  refreshToken: async (refresh: string) => {
    const response = await api.post("/auth/token/refresh/", { refresh })
    return response
  },
}

// Students API
export const studentsApi = {
  getStudents: async (params?: any) => {
    const response = await api.get("/students/students/", { params })
    return response
  },
  getStudent: async (id: number) => {
    const response = await api.get(`/students/students/${id}/`)
    return response
  },
  createStudent: async (data: any) => {
    const response = await api.post("/students/students/", data)
    return response
  },
  updateStudent: async (id: number, data: any) => {
    const response = await api.patch(`/students/students/${id}/`, data)
    return response
  },
  deleteStudent: async (id: number) => {
    const response = await api.delete(`/students/students/${id}/`)
    return response
  },
}

// Teachers API
export const teachersApi = {
  getTeachers: async (params?: any) => {
    const response = await api.get("/teachers/teachers/", { params })
    return response
  },
  getTeacher: async (id: number) => {
    const response = await api.get(`/teachers/teachers/${id}/`)
    return response
  },
  createTeacher: async (data: any) => {
    const response = await api.post("/teachers/teachers/", data)
    return response
  },
  updateTeacher: async (id: number, data: any) => {
    const response = await api.patch(`/teachers/teachers/${id}/`, data)
    return response
  },
  deleteTeacher: async (id: number) => {
    const response = await api.delete(`/teachers/teachers/${id}/`)
    return response
  },
}

// Sections API
export const sectionsApi = {
  getAll: (params?: any) => api.get("/classes/sections/", { params }),

  getById: (id: string) => api.get(`/classes/sections/${id}/`),

  create: (data: any) => api.post("/classes/sections/", data),

  update: (id: string, data: any) => api.patch(`/classes/sections/${id}/`, data),

  delete: (id: string) => api.delete(`/classes/sections/${id}/`),
}

// Classes API
export const classesApi = {
  getClasses: async (params?: any) => {
    const response = await api.get("/classes/classes/", { params })
    return response
  },
  getClass: async (id: number) => {
    const response = await api.get(`/classes/classes/${id}/`)
    return response
  },
  getSections: async (params?: any) => {
    const response = await api.get("/classes/sections/", { params })
    return response
  },
  getSection: async (id: number) => {
    const response = await api.get(`/classes/sections/${id}/`)
    return response
  },
  getAcademicYears: async () => {
    const response = await api.get("/classes/academic-years/")
    return response
  },
}

// Attendance API
export const attendanceApi = {
  getAttendance: async (params?: any) => {
    const response = await api.get("/attendance/attendance/", { params })
    return response
  },
  createAttendance: async (data: any) => {
    const response = await api.post("/attendance/attendance/", data)
    return response
  },
  updateAttendance: async (id: number, data: any) => {
    const response = await api.patch(`/attendance/attendance/${id}/`, data)
    return response
  },
  getAttendanceSummary: async (params?: any) => {
    const response = await api.get("/attendance/attendance-summary/", { params })
    return response
  },
}

// Finance/Payments API
export const paymentsApi = {
  getPayments: async (params?: any) => {
    const response = await api.get("/finance/payments/", { params })
    return response
  },
  getPayment: async (id: number) => {
    const response = await api.get(`/finance/payments/${id}/`)
    return response
  },
  createPayment: async (data: any) => {
    const response = await api.post("/finance/payments/", data)
    return response
  },
  updatePayment: async (id: number, data: any) => {
    const response = await api.patch(`/finance/payments/${id}/`, data)
    return response
  },
  getPaymentHistory: async (params?: any) => {
    const response = await api.get("/finance/payment-history/", { params })
    return response
  },
}

// Export as financeApi for backward compatibility
export const financeApi = paymentsApi

// Medical API
export const medicalApi = {
  getMedicalRecords: async (params?: any) => {
    const response = await api.get("/medical/records/", { params })
    return response
  },
  getMedicalRecord: async (id: number) => {
    const response = await api.get(`/medical/records/${id}/`)
    return response
  },
  createMedicalRecord: async (data: any) => {
    const response = await api.post("/medical/records/", data)
    return response
  },
  updateMedicalRecord: async (id: number, data: any) => {
    const response = await api.patch(`/medical/records/${id}/`, data)
    return response
  },
  getHealthCheckups: async (params?: any) => {
    const response = await api.get("/medical/health-checkups/", { params })
    return response
  },
  getEmergencyContacts: async (params?: any) => {
    const response = await api.get("/medical/emergency-contacts/", { params })
    return response
  },
}

// Reports API
export const reportsApi = {
  getDashboardAnalytics: async () => {
    const response = await api.get("/reports/dashboard/analytics/")
    return response
  },
  getRecentActivity: async () => {
    const response = await api.get("/reports/dashboard/recent-activity/")
    return response
  },
  getAlerts: async () => {
    const response = await api.get("/reports/dashboard/alerts/")
    return response
  },
  getDetailedStats: async () => {
    const response = await api.get("/reports/dashboard/stats/")
    return response
  },
  generateReport: async (data: any) => {
    const response = await api.post("/reports/reports/generate/", data)
    return response
  },
  getStudentPerformance: async (params?: any) => {
    const response = await api.get("/reports/reports/student-performance/", { params })
    return response
  },
}

export default api
