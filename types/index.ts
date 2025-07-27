// User types
export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// Student types
export interface Student {
  id: number
  full_name: string
  roll_number: string
  class_id: number
  section_id: number
  father_name: string
  father_phone: string
  phone_number?: string
  email?: string
  user?: User
  class_details?: Class
  section_details?: Section
  created_at: string
  updated_at: string
}

// Teacher types
export interface Teacher {
  id: number
  full_name: string
  phone_number: string
  father_husband_name: string
  father_husband_phone: string
  subject?: string
  email?: string
  user?: User
  created_at: string
  updated_at: string
}

// Class types
export interface Class {
  id: number
  name: string
  description?: string
  created_at: string
  updated_at: string
}

// Section types
export interface Section {
  id: number
  name: string
  class_id: number
  class_details?: Class
  created_at: string
  updated_at: string
}

// Academic Year types
export interface AcademicYear {
  id: number
  year: string
  start_date: string
  end_date: string
  is_current: boolean
  created_at: string
  updated_at: string
}

// Attendance types
export interface Attendance {
  id: number
  user: User
  date: string
  status: "present" | "absent" | "half_day"
  type: "student" | "teacher"
  notes?: string
  created_at: string
  updated_at: string
}

// Payment types
export interface Payment {
  id: number
  student: Student
  amount_due: number
  amount_paid: number
  payment_date: string
  payment_method: "cash" | "bank_transfer" | "cheque" | "online"
  fee_type: string
  academic_year: string
  receipt_number?: string
  transaction_id?: string
  status: "pending" | "paid" | "overdue"
  created_at: string
  updated_at: string
}

// Medical Record types
export interface MedicalRecord {
  id: number
  student: Student
  record_type: "emergency" | "injury" | "illness" | "medication" | "checkup"
  title: string
  description: string
  emergency_note?: string
  date_recorded: string
  conducted_by?: User
  created_at: string
  updated_at: string
}

// Leave Request types
export interface LeaveRequest {
  id: number
  user: User
  leave_type: "sick" | "casual" | "emergency" | "maternity" | "other"
  start_date: string
  end_date: string
  reason: string
  status: "pending" | "approved" | "rejected"
  approved_by?: User
  approved_at?: string
  rejected_at?: string
  created_at: string
  updated_at: string
}

// Message types
export interface Message {
  id: number
  sender: User
  recipient_user?: User
  recipient_class?: Class
  recipient_section?: Section
  message_type:
    | "announcement"
    | "leave_request"
    | "leave_response"
    | "payment_reminder"
    | "attendance_alert"
    | "medical_alert"
    | "general"
  subject: string
  content: string
  priority: "low" | "medium" | "high" | "urgent"
  recipient_type: "individual" | "role" | "class" | "all"
  recipient_role?: string
  is_read: boolean
  requires_response: boolean
  is_system_generated: boolean
  scheduled_send_time?: string
  sent_at?: string
  created_at: string
  updated_at: string
}

// File types
export interface UploadedFile {
  id: number
  file_name: string
  file_path: string
  file_size: number
  file_type: string
  uploaded_by: User
  description?: string
  is_public: boolean
  created_at: string
  updated_at: string
}

// Dashboard types
export interface DashboardStats {
  totalStudents: number
  totalTeachers: number
  totalClasses: number
  presentToday: number
  absentToday: number
  totalPayments: number
  pendingPayments: number
  medicalRecords: number
  attendanceStats: {
    present: number
    absent: number
    total_marked: number
    percentage: number
  }
}

export interface Activity {
  type: string
  title: string
  description: string
  timestamp: string
  icon: string
  color: string
}

export interface Alert {
  type: string
  title: string
  description: string
  priority: string
  icon: string
  color: string
  action_url?: string
}

// API Response types
export interface ApiResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface PaginationParams {
  page?: number
  page_size?: number
  search?: string
  ordering?: string
}

// Form types
export interface StudentFormData {
  full_name: string
  roll_number: string
  class_id: number
  section_id: number
  father_name: string
  father_phone: string
  phone_number?: string
  username: string
  password: string
  email?: string
}

export interface TeacherFormData {
  full_name: string
  phone_number: string
  father_husband_name: string
  father_husband_phone: string
  subject?: string
  username: string
  password: string
  email?: string
}

export interface AttendanceFormData {
  date: string
  type: "student" | "teacher"
  class_id?: number
  section_id?: number
  attendance_data: {
    user_id: number
    status: "present" | "absent" | "half_day"
    notes?: string
  }[]
}

export interface PaymentFormData {
  student_id: number
  amount_paid: number
  payment_date: string
  payment_method: "cash" | "bank_transfer" | "cheque" | "online"
  fee_type: string
  academic_year: string
  receipt_number?: string
  transaction_id?: string
}

export interface MedicalFormData {
  student_id: number
  record_type: "emergency" | "injury" | "illness" | "medication" | "checkup"
  title: string
  description: string
  emergency_note?: string
  date_recorded: string
}
