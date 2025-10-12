import { z } from "zod";

// Student validation schema
export const studentSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  roll_number: z.string().min(1, "Roll number is required"),
  class_id: z.number().min(1, "Please select a class"),
  section_id: z.number().min(1, "Please select a section"),
  father_name: z.string().min(2, "Father's name must be at least 2 characters"),
  father_phone: z.string().min(10, "Phone number must be at least 10 digits"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone_number: z.string().optional().or(z.literal("")), // Add phone_number field
});

export type StudentData = z.infer<typeof studentSchema>;

// 1️⃣ Define update schema
export const studentUpdateSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  father_name: z.string().min(1, "Father's name is required"),
  father_phone: z.string().min(10, "Phone number must be at least 10 digits"),
  class_id: z.string().min(1, "Class is required"),
  section_id: z.string().min(1, "Section is required"),
});
export type StudentUpdateFormData = z.infer<typeof studentUpdateSchema>;

// Teacher validation schema
export const teacherSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone_number: z.string().min(10, "Phone number must be at least 10 digits"),
  father_or_husband_name: z
    .string()
    .min(2, "Father/Husband name must be at least 2 characters"),
  father_or_husband_phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});

export type TeacherData = z.infer<typeof teacherSchema>;

export const teacherUpdateSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone_number: z.string().min(10, "Phone number must be at least 10 digits"),
  father_or_husband_name: z
    .string()
    .min(2, "Father/Husband name must be at least 2 characters"),
  father_or_husband_phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});
export type TeacherUpdateFormData = z.infer<typeof teacherUpdateSchema>;

// Principal validation schema
export const principalSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  phone_number: z.string().min(10, "Phone number must be at least 10 digits"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});

export type PrincipalData = z.infer<typeof principalSchema>;

// Payment validation schema
export const paymentSchema = z.object({
  student_id: z.number().min(1, "Please select a student"),
  amount_paid: z.number().min(1, "Amount must be greater than 0"),
  payment_method: z.enum(["cash", "bank_transfer", "cheque", "online"]),
  payment_date: z.string().min(1, "Payment date is required"),
  receipt_number: z.string().min(1, "Receipt number is required"),
  notes: z.string().optional(),
});

export type PaymentData = z.infer<typeof paymentSchema>;

// Medical record validation schema
export const medicalRecordSchema = z.object({
  student_id: z.number().min(1, "Please select a student"),
  record_type: z.enum([
    "emergency",
    "allergy",
    "medication",
    "condition",
    "incident",
    "checkup",
  ]),
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  severity: z.enum(["low", "medium", "high", "critical"]),
  date_recorded: z.string().min(1, "Date is required"),
  requires_attention: z.boolean().default(false),
  parent_notified: z.boolean().default(false),
  follow_up_date: z.string().optional(),
});

export type MedicalRecordData = z.infer<typeof medicalRecordSchema>;

// Login validation schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginData = z.infer<typeof loginSchema>;

// Attendance validation schema
export const attendanceSchema = z.object({
  user_type: z.enum(["student", "teacher"]),
  date: z.string().min(1, "Date is required"),
  class_id: z.string().optional(),
  section_id: z.string().optional(),
  attendance_data: z.array(
    z.object({
      user_id: z.number(),
      status: z.enum(["present", "absent", "half_day"]),
      remarks: z.string().optional(),
    })
  ),
});

export type AttendanceData = z.infer<typeof attendanceSchema>;

// Academic Year validation schema - make is_active required
export const academicYearSchema = z.object({
  year: z
    .string()
    .min(4, "Academic year must be at least 4 characters")
    .regex(
      /^\d{4}-\d{4}$/,
      "Academic year must be in format YYYY-YYYY (e.g., 2024-2025)"
    ),
  is_active: z.boolean(),
});

export type AcademicYearData = z.infer<typeof academicYearSchema>;

// Class validation schema
export const classSchema = z.object({
  name: z
    .string()
    .min(2, "Class name must be at least 2 characters")
    .max(50, "Class name must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9\s\-]+$/,
      "Class name can only contain letters, numbers, spaces, and hyphens"
    ),
});

export type ClassData = z.infer<typeof classSchema>;

// Section validation schema
export const sectionSchema = z.object({
  name: z
    .string()
    .min(1, "Section name is required")
    .max(20, "Section name must be less than 20 characters")
    .regex(
      /^[a-zA-Z0-9\s\-]+$/,
      "Section name can only contain letters, numbers, spaces, and hyphens"
    ),
  class_id: z.number().min(1, "Please select a class"),
});

export type SectionData = z.infer<typeof sectionSchema>;

// Exams validation schemas
export const evaluationTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});
export type EvaluationTypeData = z.infer<typeof evaluationTypeSchema>;

export const marklistCreateSchema = z.object({
  evaluation_type: z.number().min(1, "Evaluation type is required"),
  academic_year: z.number().min(1, "Academic year is required"),
  class_id: z.number().min(1, "Class is required"),
  section_id: z.number().min(1, "Section is required"),
  subject_name: z.string().min(1, "Subject name is required"),
});
export type MarklistCreateData = z.infer<typeof marklistCreateSchema>;

export const bulkUploadMarksSchema = z.object({
  entries: z.array(
    z.object({
      student: z.number().min(1, "Student is required"),
      marks_obtained: z.number().min(0, "Marks must be at least 0").max(100, "Marks cannot exceed 100"),
      remarks: z.string().optional(),
    })
  ).min(1, "At least one entry is required"),
});
export type BulkUploadMarksData = z.infer<typeof bulkUploadMarksSchema>;

export const studentMarkCreateSchema = z.object({
  marklist: z.number().min(1, "Marklist is required"),
  student: z.number().min(1, "Student is required"),
  marks_obtained: z.number().min(0, "Marks must be at least 0").max(100, "Marks cannot exceed 100"),
  remarks: z.string().optional(),
});
export type StudentMarkCreateData = z.infer<typeof studentMarkCreateSchema>;
