import { z } from "zod";

// Student validation schema
export const studentSchema = z.object({
  full_name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
  roll_number: z
    .string()
    .min(1, "Roll number is required")
    .max(20, "Roll number too long"),
  class_id: z.number().min(1, "Please select a class"),
  section_id: z.number().min(1, "Please select a section"),
  father_name: z
    .string()
    .min(2, "Father name must be at least 2 characters")
    .max(100, "Name too long"),
  father_phone: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  phone_number: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
    .optional()
    .or(z.literal("")),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
});

// Teacher validation schema - Updated to match API
export const teacherSchema = z.object({
  full_name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
  phone_number: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  father_or_husband_name: z
    .string()
    .min(2, "Father/Husband name must be at least 2 characters")
    .max(100, "Name too long"),
  father_or_husband_phone: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
});

// Teacher update schema (for editing existing teachers)
export const teacherUpdateSchema = z.object({
  full_name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
  phone_number: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  father_or_husband_name: z
    .string()
    .min(2, "Father/Husband name must be at least 2 characters")
    .max(100, "Name too long"),
  father_or_husband_phone: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be exactly 10 digits"),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
});

// Login validation schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Attendance validation schema
export const attendanceSchema = z.object({
  user: z.number().min(1, "User is required"),
  date: z.string().min(1, "Date is required"),
  status: z.enum(["present", "absent", "half_day"], {
    required_error: "Status is required",
  }),
  notes: z.string().optional(),
});

// Payment validation schema
export const paymentSchema = z.object({
  student: z.number().min(1, "Student is required"),
  academic_year: z.number().min(1, "Academic year is required"),
  fee_structure: z.number().min(1, "Fee structure is required"),
  amount_due: z.number().min(0, "Amount must be positive"),
  amount_paid: z.number().min(0, "Amount must be positive").optional(),
  due_date: z.string().min(1, "Due date is required"),
  payment_date: z.string().optional(),
  status: z.enum(["pending", "completed", "overdue"]).optional(),
  notes: z.string().optional(),
});

// Medical record validation schema
export const medicalRecordSchema = z.object({
  student: z.number().min(1, "Student is required"),
  record_type: z.enum(
    ["emergency", "allergy", "medication", "condition", "incident", "checkup"],
    {
      required_error: "Record type is required",
    }
  ),
  title: z.string().min(1, "Title is required").max(200, "Title too long"),
  description: z.string().min(1, "Description is required"),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  date_recorded: z.string().min(1, "Date is required"),
  is_active: z.boolean().optional(),
  requires_attention: z.boolean().optional(),
  parent_notified: z.boolean().optional(),
  follow_up_date: z.string().optional(),
});

// Class validation schema
export const classSchema = z.object({
  name: z.string().min(1, "Class name is required").max(50, "Name too long"),
  description: z.string().optional(),
});

// Section validation schema
export const sectionSchema = z.object({
  name: z.string().min(1, "Section name is required").max(10, "Name too long"),
  class_id: z.number().min(1, "Class is required"),
  description: z.string().optional(),
});

// Academic year validation schema
export const academicYearSchema = z.object({
  year: z.string().min(1, "Year is required").max(20, "Year too long"),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
  is_current: z.boolean().optional(),
});

// Export types
export type StudentData = z.infer<typeof studentSchema>;
export type TeacherData = z.infer<typeof teacherSchema>;
export type TeacherUpdateData = z.infer<typeof teacherUpdateSchema>;
export type LoginData = z.infer<typeof loginSchema>;
export type AttendanceData = z.infer<typeof attendanceSchema>;
export type PaymentData = z.infer<typeof paymentSchema>;
export type MedicalRecordData = z.infer<typeof medicalRecordSchema>;
export type ClassData = z.infer<typeof classSchema>;
export type SectionData = z.infer<typeof sectionSchema>;
export type AcademicYearData = z.infer<typeof academicYearSchema>;



//Additionally Added

const filterSchema = z.object({
  name: z.string().optional(),
  phone: z.string().optional(),
})

type FilterFormData = z.infer<typeof filterSchema>