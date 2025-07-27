"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { CreditCard, Heart } from "lucide-react"
import { mockStudents, mockClasses, mockSections, mockAcademicYears, mockPayments } from "@/lib/mockData"
import { financeApi, medicalApi } from "@/lib/api"
import type { Student, Payment } from "@/types"

const paymentSchema = z.object({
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

const medicalSchema = z.object({
  studentId: z.string().min(1, "Please select student"),
  emergency: z.string().min(10, "Emergency note must be at least 10 characters"),
})

type PaymentForm = z.infer<typeof paymentSchema>
type MedicalForm = z.infer<typeof medicalSchema>

export default function PaymentMedicalForm() {
  const [activeTab, setActiveTab] = useState<"payment" | "medical">("payment")
  const [loading, setLoading] = useState(false)
  const [availableSections, setAvailableSections] = useState(mockSections)
  const [availableStudents, setAvailableStudents] = useState<Student[]>([])
  const [studentPayments, setStudentPayments] = useState<Payment[]>([])
  const [totalPaid, setTotalPaid] = useState(0)

  const paymentForm = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      academicYear: "",
      class: "",
      section: "",
      studentName: "",
      studentPhone: "",
      date: new Date().toISOString().split("T")[0],
      amount: "",
    },
  })

  const medicalForm = useForm<MedicalForm>({
    resolver: zodResolver(medicalSchema),
    defaultValues: {
      studentId: "",
      emergency: "",
    },
  })

  const watchedClass = paymentForm.watch("class")
  const watchedSection = paymentForm.watch("section")
  const watchedStudent = paymentForm.watch("studentName")

  // Update sections when class changes
  useEffect(() => {
    if (watchedClass && watchedClass !== "all") {
      const sections = mockSections.filter((section) => section.class_id.toString() === watchedClass)
      setAvailableSections(sections)
      paymentForm.setValue("section", "")
      paymentForm.setValue("studentName", "")
      paymentForm.setValue("studentPhone", "")
    }
  }, [watchedClass, paymentForm])

  // Update students when section changes
  useEffect(() => {
    if (watchedClass && watchedSection && watchedClass !== "all" && watchedSection !== "all") {
      const students = mockStudents.filter(
        (student) => student.class_id?.toString() === watchedClass && student.section_id?.toString() === watchedSection,
      )
      setAvailableStudents(students)
      paymentForm.setValue("studentName", "")
      paymentForm.setValue("studentPhone", "")
    }
  }, [watchedClass, watchedSection, paymentForm])

  // Update phone when student changes
  useEffect(() => {
    if (watchedStudent) {
      const student = availableStudents.find((s) => s.id === watchedStudent)
      if (student) {
        paymentForm.setValue("studentPhone", student.fatherPhone || "")
        loadStudentPayments(student.id)
      }
    }
  }, [watchedStudent, availableStudents, paymentForm])

  const loadStudentPayments = async (studentId: string) => {
    try {
      const response = await financeApi.getPayments(studentId)
      const payments = response.results || []
      setStudentPayments(payments)
      const total = payments.reduce((sum: number, payment: Payment) => sum + payment.amount_paid, 0)
      setTotalPaid(total)
    } catch (error) {
      console.error("Error loading student payments:", error)
      // Fallback to mock data
      const payments = mockPayments.filter((p) => p.student_id.toString() === studentId)
      setStudentPayments(payments)
      const total = payments.reduce((sum, payment) => sum + payment.amount_paid, 0)
      setTotalPaid(total)
    }
  }

  const onPaymentSubmit = async (data: PaymentForm) => {
    setLoading(true)
    try {
      const student = availableStudents.find((s) => s.id === data.studentName)
      if (!student) {
        toast.error("Student not found")
        return
      }

      const paymentData = {
        student_id: Number.parseInt(data.studentName),
        amount_paid: Number.parseFloat(data.amount),
        payment_date: data.date,
        payment_method: "Cash",
        academic_year: data.academicYear,
      }

      await financeApi.createPayment(paymentData)
      toast.success("Payment added successfully!")
      paymentForm.reset({
        academicYear: "",
        class: "",
        section: "",
        studentName: "",
        studentPhone: "",
        date: new Date().toISOString().split("T")[0],
        amount: "",
      })
      setTotalPaid(0)
      setStudentPayments([])
    } catch (error) {
      console.error("Error adding payment:", error)
      toast.error("Failed to add payment. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const onMedicalSubmit = async (data: MedicalForm) => {
    setLoading(true)
    try {
      const medicalData = {
        student_id: Number.parseInt(data.studentId),
        record_type: "Emergency",
        title: "Emergency Medical Record",
        description: data.emergency,
        date_recorded: new Date().toISOString().split("T")[0],
      }

      await medicalApi.create(medicalData)
      toast.success("Medical record saved successfully!")
      medicalForm.reset()
    } catch (error) {
      console.error("Error saving medical record:", error)
      toast.error("Failed to save medical record. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment & Medical</h1>
          <p className="text-gray-600">Manage student payments and medical records</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("payment")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "payment" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <CreditCard className="h-4 w-4 inline mr-2" />
          Payment
        </button>
        <button
          onClick={() => setActiveTab("medical")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "medical" ? "bg-white text-blue-600 shadow-sm" : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Heart className="h-4 w-4 inline mr-2" />
          Medical
        </button>
      </div>

      {/* Payment Tab */}
      {activeTab === "payment" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Student Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={paymentForm.handleSubmit(onPaymentSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="academicYear">Academic Year *</Label>
                  <Select onValueChange={(value) => paymentForm.setValue("academicYear", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select academic year" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockAcademicYears.map((year) => (
                        <SelectItem key={year.id} value={year.year}>
                          {year.year} {year.is_current && "(Current)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.academicYear && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.academicYear.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="class">Class *</Label>
                  <Select onValueChange={(value) => paymentForm.setValue("class", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockClasses.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.class && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.class.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section">Section *</Label>
                  <Select onValueChange={(value) => paymentForm.setValue("section", value)} disabled={!watchedClass}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSections.map((section) => (
                        <SelectItem key={section.id} value={section.id.toString()}>
                          {section.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.section && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.section.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="studentName">Student Name *</Label>
                  <Select
                    onValueChange={(value) => paymentForm.setValue("studentName", value)}
                    disabled={!watchedSection}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableStudents.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.name} ({student.rollNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.studentName && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.studentName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="studentPhone">Phone Number</Label>
                  <Input
                    id="studentPhone"
                    {...paymentForm.register("studentPhone")}
                    placeholder="Student phone number"
                    readOnly
                    className="bg-gray-50"
                  />
                  {paymentForm.formState.errors.studentPhone && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.studentPhone.message}</p>
                  )}
                </div>
              </div>

              {/* Payment Summary */}
              {watchedStudent && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-blue-900">Payment Summary</h3>
                      <p className="text-sm text-blue-700">
                        Student: {availableStudents.find((s) => s.id === watchedStudent)?.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-blue-700">Total Paid</p>
                      <p className="text-lg font-bold text-blue-900">₹{totalPaid.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input id="date" type="date" {...paymentForm.register("date")} className="w-full" />
                  {paymentForm.formState.errors.date && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.date.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Pay Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    {...paymentForm.register("amount")}
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                  />
                  {paymentForm.formState.errors.amount && (
                    <p className="text-sm text-red-600">{paymentForm.formState.errors.amount.message}</p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Processing..." : "Submit Payment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Medical Tab */}
      {activeTab === "medical" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Medical Emergency Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={medicalForm.handleSubmit(onMedicalSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="studentId">Select Student *</Label>
                <Select onValueChange={(value) => medicalForm.setValue("studentId", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select student" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockStudents.map((student) => (
                      <SelectItem key={student.id} value={student.id}>
                        {student.name} - {student.class} {student.section} ({student.rollNumber})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {medicalForm.formState.errors.studentId && (
                  <p className="text-sm text-red-600">{medicalForm.formState.errors.studentId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergency">Medical Emergency Note *</Label>
                <Textarea
                  id="emergency"
                  {...medicalForm.register("emergency")}
                  placeholder="Enter detailed medical emergency information, allergies, medications, or special instructions..."
                  rows={6}
                  className="resize-none"
                />
                {medicalForm.formState.errors.emergency && (
                  <p className="text-sm text-red-600">{medicalForm.formState.errors.emergency.message}</p>
                )}
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800">Important Medical Information</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Please provide detailed information about any medical conditions, allergies, medications, or
                      emergency procedures that school staff should be aware of. This information will be kept
                      confidential and used only in case of medical emergencies.
                    </p>
                  </div>
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving..." : "Save Medical Record"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
