// User Types
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: "admin" | "student" | "teacher" | "principal";
  is_active: boolean;
  created_at: string;
}

// Student Types
export interface Student {
  id: number;
  user_id?: User;
  user_details?: User;
  class_details?: Class;
  section_details?: Section;
  full_name: string;
  roll_number: string;
  class_id: number;
  section_id: number;
  father_name: string;
  father_phone: string;
  phone_number?: string;
  created_at: string;
  updated_at?: string;
  user: number;
}

// Teacher Types - Updated to match Django API
export interface Teacher {
  id: number;
  user_id?: User;
  user_details?: User;
  full_name: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  father_or_husband_name: string;
  father_or_husband_phone: string;
  email?: string;
  subject?: string;
  created_at: string;
  updated_at?: string;
  user: number;
}

// Principal Types
export interface Principal {
  id: number;
  user_details?: User;
  full_name: string;
  phone_number: string;
  created_at: string;
  user: number;
}

export interface PrincipalCreateData {
  full_name: string;
  phone_number: string;
  username: string;
  password: string;
  email?: string;
}

export interface PrincipalUpdateData {
  full_name?: string;
  phone_number?: string;
  email?: string;
  user_details?: {
    username?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    is_active?: boolean;
  };
}

// Class Types
export interface AcademicYear {
  id: number;
  year: string;
  is_active: boolean;
  created_at: string;
}

// Types for API data
export interface AcademicYearCreateData {
  year: string;
  is_active: boolean;
}

export interface AcademicYearUpdateData
  extends Partial<AcademicYearCreateData> { }

export interface Class {
  id: number;
  name: string;
  sections: Section[];
  created_at: string;
}
export interface ClassCreateData {
  name: string;
}

export interface ClassUpdateData extends Partial<ClassCreateData> { }

export interface Section {
  id: number;
  name: string;
  class_id: number;
  created_at: string;
  class_name?: string;
}

export interface SectionCreateData {
  name: string;
  class_id: number;
}

export interface SectionUpdateData extends Partial<SectionCreateData> { }

// Attendance Types
export interface Attendance {
  id: number;
  user_details?: User;
  date: string;
  status: "present" | "absent" | "half_day";
  notes?: string;
  created_at: string;
  updated_at?: string;
  user: number;
}

export interface AttendanceSummary {
  id: number;
  user_details?: User;
  month: number;
  year: number;
  total_days: number;
  present_days: number;
  absent_days: number;
  half_days: number;
  attendance_percentage: number;
  user: number;
}

export type FeeCategory = "academic" | "term" | "service" | "other";

export interface FeeStructure {
  id: number;
  class_id: number;
  academic_year: number;
  fee_type:
  | "tuition"
  | "admission"
  | "exam"
  | "transport"
  | "library"
  | "sports"
  | "other";
  category: FeeCategory;
  term?: string | null;
  description?: string;
  amount: number;
  due_date: string;
  is_mandatory: boolean;
  created_at: string;
}

export interface PaymentHistory {
  id: number;
  payment: number;
  amount: string | number;
  payment_date: string;
  payment_method: "cash" | "bank_transfer" | "cheque" | "online";
  transaction_id?: string | null;
  receipt_number: string;
  created_at: string;
  received_by_details?: {
    id: number;
    name: string;
    username?: string | null;
  } | null;
}

export interface Payment {
  id: number;
  student_details?: Student;
  academic_year_details?: AcademicYear;
  fee_structure_details?: FeeStructure;
  history?: PaymentHistory[];
  amount_due: string | number;
  amount_paid: string | number;
  due_date?: string | null;
  payment_date?: string | null;
  payment_method?: "cash" | "bank_transfer" | "cheque" | "online" | null;
  transaction_id?: string | null;
  status: "pending" | "partial" | "paid" | "overdue";
  remarks?: string | null;
  created_at: string;
  updated_at?: string;
  student: number;
  academic_year: number;
  fee_structure: number;
}

export interface PaymentSummaryItem {
  payment: Payment;
  outstanding: string;
  fee_label: string;
  category: FeeCategory;
  term?: string | null;
}

// Medical Types
export interface MedicalRecord {
  id: number;
  student_details?: Student;
  recorded_by_details?: User;
  record_type:
  | "emergency"
  | "allergy"
  | "medication"
  | "condition"
  | "incident"
  | "checkup";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  date_recorded: string;
  is_active: boolean;
  requires_attention: boolean;
  parent_notified: boolean;
  follow_up_date?: string;
  created_at: string;
  updated_at?: string;
  student: number;
  recorded_by: number;
}

export interface HealthCheckup {
  id: number;
  student_details?: Student;
  conducted_by_details?: User;
  checkup_date: string;
  height?: number;
  weight?: number;
  blood_pressure?: string;
  vision_status?: string;
  dental_status?: string;
  general_health?: string;
  recommendations?: string;
  next_checkup_date?: string;
  created_at: string;
  student: number;
  conducted_by: number;
}

export interface EmergencyContact {
  id: number;
  student_details?: Student;
  name: string;
  relationship: "father" | "mother" | "guardian" | "sibling" | "other";
  phone_primary: string;
  phone_secondary?: string;
  email?: string;
  address: string;
  is_primary: boolean;
  created_at: string;
  updated_at?: string;
  student: number;
}

// Dashboard Types
export interface DashboardStats {
  students: {
    total: number;
    new_this_month: number;
    by_class: Array<{
      class_id__name: string;
      count: number;
    }>;
  };
  teachers: {
    total: number;
    new_this_month: number;
    by_subject: Array<{
      subject: string;
      count: number;
    }>;
  };
  attendance: {
    today: {
      present: number;
      absent: number;
      half_day: number;
    };
    this_week: any[];
    this_month: {
      present: number;
      absent: number;
      half_day: number;
    };
  };
  financial: {
    total_collected: number;
    this_month: number;
    pending: number;
    by_class: any[];
  };
  generated_at: string;
}

export interface DashboardAnalytics {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  presentToday: number;
  absentToday: number;
  totalPayments: number;
  pendingPayments: number;
  medicalRecords: number;
  attendanceStats: {
    present: number;
    absent: number;
    total_marked: number;
    percentage: number;
  };
}

export interface DashboardActivity {
  type: string;
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: string;
}

export interface RecentActivity {
  activities: DashboardActivity[];
  count: number;
}

export interface DashboardAlert {
  type: string;
  title: string;
  description: string;
  priority: "low" | "medium" | "high" | "info";
  icon: string;
  color: string;
  action_url: string;
}

export interface AlertsResponse {
  alerts: DashboardAlert[];
  count: number;
}

// API Response Types
export interface ApiResponse<T> {
  count?: number;
  next?: string | null;
  previous?: string | null;
  results?: T[];
  data?: T;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Form Types
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
}

// Teacher Form Data for API
export interface TeacherCreateData {
  first_name: string;
  last_name: string;
  phone_number: string;
  father_or_husband_name: string;
  father_or_husband_phone: string;
  username: string;
  password: string;
  email?: string;
}

export interface TeacherUpdateData {
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone_number?: string;
  father_or_husband_name?: string;
  father_or_husband_phone?: string;
  email?: string;
}

// Filter Types
export interface StudentFilters {
  class_id?: string;
  section_id?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface TeacherFilters {
  search?: string;
  page?: number;
  page_size?: number;
}

export interface AttendanceFilters {
  date?: string;
  class_id?: string;
  section_id?: string;
  status?: string;
  user_type?: "student" | "teacher";
  page?: number;
  page_size?: number;
}

export interface PaymentFilters {
  student_id?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  academic_year?: string;
  page?: number;
  page_size?: number;
}

export interface Message {
  id: number;
  sender: number;
  sender_details: User;
  recipient_user: number | null;
  recipient_user_details: User | null;
  message_type: string;
  subject: string;
  content: string;
  priority: string;
  recipient_type: string;
  recipient_role: string | null;
  recipient_class: number | null;
  recipient_section: number | null;
  is_read: boolean;
  requires_response: boolean;
  is_system_generated: boolean;
  scheduled_send_time: string | null;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
  related_leave_request: number | null;
  related_payment: number | null;
  related_attendance: number | null;
}

export interface Notification {
  id: number;
  user: number;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  action_url: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface MessageTemplate {
  id: number;
  name: string;
  template_type: string;
  subject_template: string;
  content_template: string;
  is_active: boolean;
  created_by: number;
  created_by_details?: User;
  created_at: string;
}

// Exams Types
export interface EvaluationType {
  id: number;
  name: string;
  description?: string;
  created_at: string;
  updated_at?: string;
}

export interface Marklist {
  id: number;
  evaluation_type: number;
  evaluation_type_details?: EvaluationType;
  academic_year: number;
  academic_year_details?: AcademicYear;
  class_id: number;
  section_id: number;
  class_details?: Class;
  section_details?: Section;
  subject_name: string;
  is_approved?: boolean;
  approved_at?: string | null;
  approved_by_details?: User | null;
  created_at: string;
  updated_at?: string;
}

export interface StudentMark {
  id: number;
  marklist: number;
  marklist_details?: Marklist;
  student: number;
  student_details?: Student;
  marks_obtained: number;
  remarks?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface MarkHistory {
  id: number;
  mark: number; // StudentMark id
  mark_details?: StudentMark;
  previous_marks?: number | null;
  new_marks?: number | null;
  remarks?: string | null;
  changed_by_details?: User | null;
  changed_at: string;
}
