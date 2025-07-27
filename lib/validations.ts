import { z } from "zod"

// Student Registration Schema
export const studentRegistrationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  rollNumber: z.string().min(1, "Roll number is required"),
  class: z.string().min(1, "Please select a class"),
  section: z.string().min(1, "Please select a section"),
  fatherName: z.string().min(2, "Father's name must be at least 2 characters"),
  fatherPhone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  phoneNumber: z
    .string()
    .regex(/^\d{10}$/, "Phone number must be 10 digits")
    .optional()
    .or(z.literal("")),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
})

export type StudentRegistrationData = z.infer<typeof studentRegistrationSchema>

// Teacher Registration Schema
export const teacherRegistrationSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  phoneNumber: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  fatherHusbandName: z.string().min(2, "Father/Husband name must be at least 2 characters"),
  fatherHusbandPhone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  subject: z.string().min(1, "Please select a subject"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
})

export type TeacherRegistrationData = z.infer<typeof teacherRegistrationSchema>

// Attendance Schema
export const attendanceSchema = z.object({
  type: z.enum(["student", "teacher"], {
    required_error: "Please select attendance type",
  }),
  date: z.string().min(1, "Please select a date"),
  class: z.string().optional(),
  section: z.string().optional(),
  teacherName: z.string().optional(),
  teacherPhone: z.string().optional(),
})

export type AttendanceData = z.infer<typeof attendanceSchema>

// Payment Schema
export const paymentSchema = z.object({
  academicYear: z.string().min(1, "Please select academic year"),
  class: z.string().min(1, "Please select class"),
  section: z.string().min(1, "Please select section"),
  studentName: z.string().min(1, "Please select student"),
  studentPhone: z.string().min(1, "Student phone is required"),
  date: z.string().min(1, "Please select date"),
  amount: z
    .string()
    .min(1, "Please enter amount")
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Amount must be a positive number",
    }),
})

export type PaymentData = z.infer<typeof paymentSchema>

// Medical Schema
export const medicalSchema = z.object({
  studentId: z.string().min(1, "Please select student"),
  emergency: z.string().min(10, "Emergency note must be at least 10 characters"),
})

export type MedicalData = z.infer<typeof medicalSchema>

// Login Schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
})

export type LoginData = z.infer<typeof loginSchema>

// Filter Schemas
export const studentFilterSchema = z.object({
  class: z.string(),
  section: z.string(),
  search: z.string().optional(),
})

export type StudentFilterData = z.infer<typeof studentFilterSchema>

export const teacherFilterSchema = z.object({
  search: z.string().optional(),
  subject: z.string().optional(),
})

export type TeacherFilterData = z.infer<typeof teacherFilterSchema>
