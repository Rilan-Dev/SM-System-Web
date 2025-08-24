"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CreditCard, Heart, DollarSign, FileText } from "lucide-react";
import { studentsApi, financeApi, medicalApi, classesApi } from "@/lib/api";
import type { Student, Class, Section, Payment } from "@/types";
import { toast } from "sonner";

// Custom payment form schema
const paymentFormSchema = z.object({
  class_id: z.number().min(1, "Please select a class"),
  section_id: z.number().min(1, "Please select a section"),
  student_id: z.number().min(1, "Please select a student"),
  amount_paid: z.number().min(0.01, "Amount must be greater than 0"),
  payment_date: z.string().min(1, "Payment date is required"),
  payment_method: z.enum(["cash", "bank_transfer", "cheque", "online"]),
  transaction_id: z.string().optional(),
});

// Custom medical form schema
const medicalFormSchema = z.object({
  student_id: z.number().min(1, "Please select a student"),
  record_type: z.enum([
    "emergency",
    "allergy",
    "medication",
    "condition",
    "incident",
    "checkup",
  ]),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  severity: z.enum(["low", "medium", "high", "critical"]),
  date_recorded: z.string().min(1, "Date is required"),
});

type PaymentFormData = z.infer<typeof paymentFormSchema>;
type MedicalFormData = z.infer<typeof medicalFormSchema>;

export default function PaymentMedicalForm() {
  const [activeTab, setActiveTab] = useState<"payment" | "medical">("payment");
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentPayments, setStudentPayments] = useState<Payment[]>([]);
  const [totalPaid, setTotalPaid] = useState(0);

  const paymentForm = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: "cash",
    },
  });

  const medicalForm = useForm<MedicalFormData>({
    resolver: zodResolver(medicalFormSchema),
    defaultValues: {
      record_type: "emergency",
      date_recorded: new Date().toISOString().split("T")[0],
      severity: "medium",
    },
  });

  const watchedClass = paymentForm.watch("class_id");
  const watchedSection = paymentForm.watch("section_id");
  const watchedStudent = paymentForm.watch("student_id");

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (watchedClass) {
      loadSections(watchedClass);
      paymentForm.setValue("section_id", undefined as any);
      paymentForm.setValue("student_id", undefined as any);
    }
  }, [watchedClass, paymentForm]);

  useEffect(() => {
    if (watchedClass && watchedSection) {
      loadStudents(watchedClass, watchedSection);
      paymentForm.setValue("student_id", undefined as any);
    }
  }, [watchedClass, watchedSection, paymentForm]);

  useEffect(() => {
    if (watchedStudent) {
      const student = students.find((s) => s.id === watchedStudent);
      setSelectedStudent(student || null);
      if (student) {
        loadStudentPayments(student.id);
      }
    }
  }, [watchedStudent, students]);

  const loadClasses = async () => {
    try {
      const response = await classesApi.getAll();
      const classesData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.results)
        ? response.data.results
        : [];
      setClasses(classesData);
    } catch (error) {
      console.error("Error loading classes:", error);
      toast.error("Failed to load classes");
      setClasses([]);
    }
  };

  const loadSections = async (classId: number) => {
    try {
      const response = await classesApi.getSections(classId);
      const sectionsData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.results)
        ? response.data.results
        : [];
      setSections(sectionsData);
    } catch (error) {
      console.error("Error loading sections:", error);
      toast.error("Failed to load sections");
      setSections([]);
    }
  };

  const loadStudents = async (classId: number, sectionId: number) => {
    try {
      const response = await studentsApi.getAll({
        class_id: classId.toString(),
        section_id: sectionId.toString(),
      });
      const studentsData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.results)
        ? response.data.results
        : [];
      setStudents(studentsData);
    } catch (error) {
      console.error("Error loading students:", error);
      toast.error("Failed to load students");
      setStudents([]);
    }
  };

  const loadStudentPayments = async (studentId: number) => {
    try {
      const response = await financeApi.getStudentPayments(studentId);
      const payments = response.data.results || response.data || [];
      setStudentPayments(payments);
      const total = payments.reduce(
        (sum: number, payment: Payment) => sum + payment.amount_paid,
        0
      );
      setTotalPaid(total);
    } catch (error) {
      console.error("Error loading student payments:", error);
      setStudentPayments([]);
      setTotalPaid(0);
    }
  };

  const onPaymentSubmit = async (data: PaymentFormData) => {
    if (!selectedStudent) {
      toast.error("Please select a student");
      return;
    }

    setLoading(true);
    try {
      await financeApi.createPayment({
        student: selectedStudent.id,
        amount_paid: data.amount_paid,
        payment_date: data.payment_date,
        // Remove payment_method as it's not in Payment type
        academic_year: 1, // You might want to make this dynamic
        fee_structure: 1, // You might want to make this dynamic
        amount_due: data.amount_paid,
        due_date: data.payment_date,
        notes: data.transaction_id
          ? `Transaction ID: ${data.transaction_id}`
          : undefined,
      });

      toast.success("Payment recorded successfully!");
      paymentForm.reset({
        payment_date: new Date().toISOString().split("T")[0],
        payment_method: "cash",
      });
      setSelectedStudent(null);
      setTotalPaid(0);
      setStudentPayments([]);
    } catch (error: any) {
      console.error("Error recording payment:", error);
      toast.error(error.response?.data?.message || "Failed to record payment");
    } finally {
      setLoading(false);
    }
  };

  const onMedicalSubmit = async (data: MedicalFormData) => {
    setLoading(true);
    try {
      await medicalApi.createRecord({
        student: data.student_id,
        record_type: data.record_type,
        title: data.title,
        description: data.description,
        severity: data.severity,
        date_recorded: data.date_recorded,
      });
      toast.success("Medical record saved successfully!");
      medicalForm.reset({
        record_type: "emergency",
        date_recorded: new Date().toISOString().split("T")[0],
        severity: "medium",
      });
    } catch (error: any) {
      console.error("Error saving medical record:", error);
      toast.error(
        error.response?.data?.message || "Failed to save medical record"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Payment & Medical Records
          </h1>
          <p className="text-gray-600">
            Manage student payments and medical information
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("payment")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === "payment"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <CreditCard className="h-4 w-4" />
          Payment
        </button>
        <button
          onClick={() => setActiveTab("medical")}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === "medical"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          <Heart className="h-4 w-4" />
          Medical
        </button>
      </div>

      {/* Payment Tab */}
      {activeTab === "payment" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Student Payment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={paymentForm.handleSubmit(onPaymentSubmit)}
              className="space-y-6"
            >
              {/* Student Selection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="class">Class *</Label>
                  <Select
                    onValueChange={(value) =>
                      paymentForm.setValue("class_id", Number.parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.class_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.class_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section">Section *</Label>
                  <Select
                    onValueChange={(value) =>
                      paymentForm.setValue("section_id", Number.parseInt(value))
                    }
                    disabled={!watchedClass}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                    <SelectContent>
                      {sections.map((section) => (
                        <SelectItem
                          key={section.id}
                          value={section.id.toString()}
                        >
                          {section.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.section_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.section_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student">Student *</Label>
                  <Select
                    onValueChange={(value) =>
                      paymentForm.setValue("student_id", Number.parseInt(value))
                    }
                    disabled={!watchedSection}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem
                          key={student.id}
                          value={student.id.toString()}
                        >
                          {student.full_name} ({student.roll_number})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.student_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.student_id.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Student Info & Payment Summary */}
              {selectedStudent && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-medium text-blue-900">
                        Student Information
                      </h3>
                      <p className="text-sm text-blue-700">
                        Name: {selectedStudent.full_name}
                      </p>
                      <p className="text-sm text-blue-700">
                        Roll: {selectedStudent.roll_number}
                      </p>
                      <p className="text-sm text-blue-700">
                        Father: {selectedStudent.father_name}
                      </p>
                      <p className="text-sm text-blue-700">
                        Phone: {selectedStudent.father_phone}
                      </p>
                    </div>
                    <div className="text-right">
                      <h3 className="font-medium text-blue-900">
                        Payment Summary
                      </h3>
                      <p className="text-2xl font-bold text-blue-900">
                        ₹{totalPaid.toLocaleString()}
                      </p>
                      <p className="text-sm text-blue-700">Total Paid</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Enter amount"
                    {...paymentForm.register("amount_paid", {
                      valueAsNumber: true,
                    })}
                  />
                  {paymentForm.formState.errors.amount_paid && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.amount_paid.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment_date">Payment Date *</Label>
                  <Input
                    id="payment_date"
                    type="date"
                    {...paymentForm.register("payment_date")}
                  />
                  {paymentForm.formState.errors.payment_date && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.payment_date.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="payment_method">Payment Method *</Label>
                  <Select
                    onValueChange={(value) =>
                      paymentForm.setValue("payment_method", value as any)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="bank_transfer">
                        Bank Transfer
                      </SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                      <SelectItem value="online">Online</SelectItem>
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.payment_method && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.payment_method.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="transaction_id">Transaction ID</Label>
                  <Input
                    id="transaction_id"
                    placeholder="Enter transaction ID (optional)"
                    {...paymentForm.register("transaction_id")}
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Recording Payment..." : "Record Payment"}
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
              <FileText className="h-5 w-5" />
              Medical Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={medicalForm.handleSubmit(onMedicalSubmit)}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="medical_student">Student *</Label>
                  <Select
                    onValueChange={(value) =>
                      medicalForm.setValue("student_id", Number.parseInt(value))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                    <SelectContent>
                      {students.map((student) => (
                        <SelectItem
                          key={student.id}
                          value={student.id.toString()}
                        >
                          {student.full_name} - {student.roll_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {medicalForm.formState.errors.student_id && (
                    <p className="text-sm text-red-600">
                      {medicalForm.formState.errors.student_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="record_type">Record Type *</Label>
                  <Select
                    onValueChange={(value) =>
                      medicalForm.setValue("record_type", value as any)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select record type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="emergency">Emergency</SelectItem>
                      <SelectItem value="allergy">Allergy</SelectItem>
                      <SelectItem value="medication">Medication</SelectItem>
                      <SelectItem value="condition">
                        Medical Condition
                      </SelectItem>
                      <SelectItem value="incident">Incident</SelectItem>
                      <SelectItem value="checkup">Health Checkup</SelectItem>
                    </SelectContent>
                  </Select>
                  {medicalForm.formState.errors.record_type && (
                    <p className="text-sm text-red-600">
                      {medicalForm.formState.errors.record_type.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="severity">Severity *</Label>
                  <Select
                    onValueChange={(value) =>
                      medicalForm.setValue("severity", value as any)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                  {medicalForm.formState.errors.severity && (
                    <p className="text-sm text-red-600">
                      {medicalForm.formState.errors.severity.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date_recorded">Date *</Label>
                  <Input
                    id="date_recorded"
                    type="date"
                    {...medicalForm.register("date_recorded")}
                  />
                  {medicalForm.formState.errors.date_recorded && (
                    <p className="text-sm text-red-600">
                      {medicalForm.formState.errors.date_recorded.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter record title"
                  {...medicalForm.register("title")}
                />
                {medicalForm.formState.errors.title && (
                  <p className="text-sm text-red-600">
                    {medicalForm.formState.errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Enter detailed medical information, symptoms, treatment, etc."
                  rows={6}
                  {...medicalForm.register("description")}
                />
                {medicalForm.formState.errors.description && (
                  <p className="text-sm text-red-600">
                    {medicalForm.formState.errors.description.message}
                  </p>
                )}
              </div>

              <Alert>
                <Heart className="h-4 w-4" />
                <AlertDescription>
                  This medical information will be kept confidential and used
                  only for emergency purposes and proper medical care of the
                  student.
                </AlertDescription>
              </Alert>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Saving Record..." : "Save Medical Record"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
