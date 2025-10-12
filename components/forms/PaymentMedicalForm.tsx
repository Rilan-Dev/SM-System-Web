"use client";

import { useEffect, useMemo, useState } from "react";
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
import {
  studentsApi,
  financeApi,
  medicalApi,
  classesApi,
  academicsApi,
} from "@/lib/api";
import type {
  Student,
  Class,
  Section,
  PaymentSummaryItem,
  AcademicYear,
  FeeCategory,
} from "@/types";
import { toast } from "sonner";

const requiredSelect = (message: string) =>
  z.coerce.number().refine((value) => Number.isFinite(value) && value > 0, {
    message,
  });

const paymentFormSchema = z.object({
  class_id: requiredSelect("Please select a class"),
  section_id: requiredSelect("Please select a section"),
  student_id: requiredSelect("Please select a student"),
  academic_year_id: requiredSelect("Please select an academic year"),
  payment_id: requiredSelect("Please select a fee component"),
  amount_paid: z
    .coerce
    .number()
    .refine((value) => Number.isFinite(value) && value > 0, {
      message: "Amount must be greater than 0",
    }),
  payment_date: z.string().min(1, "Payment date is required"),
  payment_method: z.enum(["cash", "bank_transfer", "cheque", "online"]),
  transaction_id: z.string().optional(),
});

const medicalFormSchema = z.object({
  student_id: requiredSelect("Please select a student"),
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

const formatCurrency = (value: number | string | null | undefined) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const Spinner = () => (
  <span
    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"
    aria-hidden="true"
  />
);

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString();
};

const titleCase = (value: string) =>
  value
    .replace(/_/g, " ")
    .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());

export default function PaymentMedicalForm() {
  const [activeTab, setActiveTab] = useState<"payment" | "medical">("payment");
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummaryItem[]>(
    []
  );
  const [selectedPaymentItem, setSelectedPaymentItem] =
    useState<PaymentSummaryItem | null>(null);
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalDue, setTotalDue] = useState(0);
  const [totalOutstanding, setTotalOutstanding] = useState(0);
  const [selectedCategory, setSelectedCategory] =
    useState<FeeCategory | "all">("all");
  const [classesLoading, setClassesLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [academicYearsLoading, setAcademicYearsLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const paymentForm = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: {
      payment_date: new Date().toISOString().split("T")[0],
      payment_method: "cash",
      amount_paid: 0,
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
  const watchedAcademicYear = paymentForm.watch("academic_year_id");
  const watchedPaymentId = paymentForm.watch("payment_id");
  const watchedPaymentMethod = paymentForm.watch("payment_method");

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (watchedClass) {
      loadSections(watchedClass);
      paymentForm.resetField("section_id");
      paymentForm.resetField("student_id");
      paymentForm.resetField("payment_id");
      setSections([]);
      setStudents([]);
      resetPaymentSummary();
    }
  }, [watchedClass, paymentForm]);

  useEffect(() => {
    if (watchedClass && watchedSection) {
      loadStudents(watchedClass, watchedSection);
      paymentForm.resetField("student_id");
      paymentForm.resetField("payment_id");
      setStudents([]);
      resetPaymentSummary();
    }
  }, [watchedClass, watchedSection, paymentForm]);

  useEffect(() => {
    if (watchedStudent && watchedAcademicYear) {
      const student = students.find((s) => s.id === watchedStudent) || null;
      setSelectedStudent(student);
      if (student) {
        loadStudentPayments(student.id, watchedAcademicYear);
      }
    } else {
      setSelectedStudent(null);
      resetPaymentSummary();
    }
  }, [watchedStudent, watchedAcademicYear, students]);

  useEffect(() => {
    if (!watchedPaymentId || paymentSummary.length === 0) {
      setSelectedPaymentItem(null);
      return;
    }

    const paymentItem =
      paymentSummary.find((item) => item.payment.id === watchedPaymentId) ||
      null;
    setSelectedPaymentItem(paymentItem);

    if (paymentItem) {
      const outstanding = Number(paymentItem.outstanding);
      const suggestedAmount =
        outstanding > 0 ? outstanding : paymentItem.payment.amount_due;
      const currentAmount = paymentForm.getValues("amount_paid") ?? 0;
      if (Math.abs(currentAmount - suggestedAmount) > 0.01) {
        paymentForm.setValue("amount_paid", Number(suggestedAmount));
      }
    }
  }, [watchedPaymentId, paymentSummary, paymentForm]);

  useEffect(() => {
    if (selectedCategory === "all") {
      return;
    }
    const hasCategory = paymentSummary.some(
      (item) => item.category === selectedCategory
    );
    if (!hasCategory) {
      setSelectedCategory("all");
    }
  }, [paymentSummary, selectedCategory]);

  useEffect(() => {
    if (selectedCategory === "all" || !paymentSummary.length) {
      return;
    }
    const currentPaymentId = paymentForm.getValues("payment_id");
    const hasValidSelection =
      typeof currentPaymentId === "number" &&
      Number.isFinite(currentPaymentId) &&
      paymentSummary.some(
        (item) =>
          item.payment.id === currentPaymentId &&
          item.category === selectedCategory
      );
    if (hasValidSelection) {
      return;
    }
    const nextItem = paymentSummary.find(
      (item) => item.category === selectedCategory
    );
    if (nextItem) {
      paymentForm.setValue("payment_id", nextItem.payment.id);
    } else {
      paymentForm.resetField("payment_id");
    }
  }, [selectedCategory, paymentSummary, paymentForm]);

  const loadInitialData = async () => {
    await Promise.all([loadClasses(), loadAcademicYears()]);
  };

  const resetPaymentSummary = () => {
    setPaymentSummary([]);
    setSelectedPaymentItem(null);
    setTotalPaid(0);
    setTotalDue(0);
    setTotalOutstanding(0);
    setSelectedCategory("all");
    paymentForm.setValue("amount_paid", 0);
    setSummaryLoading(false);
  };

  const loadClasses = async () => {
    setClassesLoading(true);
    try {
      const response = await classesApi.getAll();
      console.log("Classes response:", response.data);
      const classesData = response.data ?? [];
      setClasses(classesData);
    } catch (error) {
      console.error("Error loading classes:", error);
      toast.error("Failed to load classes");
      setClasses([]);
    } finally {
      setClassesLoading(false);
    }
  };

  const loadAcademicYears = async () => {
    setAcademicYearsLoading(true);
    try {
      const response = await academicsApi.getAll();
      const years: AcademicYear[] = response.data?.results ?? [];
      setAcademicYears(years);
      const activeYear =
        years.find((year) => year.is_active) ?? years.at(0) ?? null;
      if (activeYear) {
        paymentForm.setValue("academic_year_id", activeYear.id);
      }
    } catch (error) {
      console.error("Error loading academic years:", error);
      toast.error("Failed to load academic years");
      setAcademicYears([]);
    } finally {
      setAcademicYearsLoading(false);
    }
  };

  const loadSections = async (classId: number) => {
    setSectionsLoading(true);
    try {
      const response = await classesApi.getSections(classId);
      const sectionsData = response.data ?? [];
      setSections(sectionsData);
    } catch (error) {
      console.error("Error loading sections:", error);
      toast.error("Failed to load sections");
      setSections([]);
    } finally {
      setSectionsLoading(false);
    }
  };

  const loadStudents = async (classId: number, sectionId: number) => {
    setStudentsLoading(true);
    try {
      const response = await studentsApi.getAll({
        class_id: classId.toString(),
        section_id: sectionId.toString(),
      });
      const studentsData = response.data ?? [];
      setStudents(studentsData);
    } catch (error) {
      console.error("Error loading students:", error);
      toast.error("Failed to load students");
      setStudents([]);
    } finally {
      setStudentsLoading(false);
    }
  };

  const loadStudentPayments = async (
    studentId: number,
    academicYearId: number
  ) => {
    setSummaryLoading(true);
    try {
      const response = await financeApi.getStudentPayments(
        studentId,
        academicYearId
      );
      const summary = Array.isArray(response.data) ? response.data : [];
      setPaymentSummary(summary);

      const totals = summary.reduce(
        (acc, item) => {
          acc.paid += Number(item.payment.amount_paid || 0);
          acc.due += Number(item.payment.amount_due || 0);
          acc.outstanding += Number(item.outstanding || 0);
          return acc;
        },
        { paid: 0, due: 0, outstanding: 0 }
      );

      setTotalPaid(totals.paid);
      setTotalDue(totals.due);
      setTotalOutstanding(totals.outstanding);

      if (summary.length > 0) {
        const pool =
          selectedCategory === "all"
            ? summary
            : summary.filter((item) => item.category === selectedCategory);
        const candidate =
          pool.find((item) => Number(item.outstanding) > 0) ||
          pool.at(0) ||
          summary.find((item) => Number(item.outstanding) > 0) ||
          summary.at(0) ||
          null;
        if (candidate) {
          paymentForm.setValue("payment_id", candidate.payment.id);
        }
      } else {
        paymentForm.resetField("payment_id");
      }
    } catch (error) {
      console.error("Error loading student payments:", error);
      toast.error("Failed to load student payment summary");
      resetPaymentSummary();
    } finally {
      setSummaryLoading(false);
    }
  };

  const onPaymentSubmit = async (data: PaymentFormData) => {
    if (!selectedStudent || !selectedPaymentItem) {
      toast.error("Please select a student and fee component");
      return;
    }

    const outstanding = Number(selectedPaymentItem.outstanding || 0);
    if (outstanding > 0 && data.amount_paid - outstanding > 0.01) {
      toast.error("Amount cannot exceed outstanding balance for this fee");
      return;
    }

    setLoading(true);
    try {
      await financeApi.recordPayment(data.payment_id, {
        amount: data.amount_paid,
        payment_method: data.payment_method,
        payment_date: data.payment_date,
        transaction_id: data.transaction_id,
      });

      toast.success("Payment recorded successfully!");
      await loadStudentPayments(
        selectedStudent.id,
        paymentForm.getValues("academic_year_id")
      );
      paymentForm.setValue("transaction_id", "");
    } catch (error: any) {
      console.error("Error recording payment:", error);
      const message =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Failed to record payment";
      toast.error(message);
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

  const summaryItems = useMemo(() => {
    return paymentSummary.map((item) => ({
      id: item.payment.id,
      label: item.fee_label,
      category: item.category as FeeCategory,
      term: item.term,
      due: formatCurrency(item.payment.amount_due),
      paid: formatCurrency(item.payment.amount_paid),
      outstanding: formatCurrency(item.outstanding),
      outstandingRaw: Number(item.outstanding || 0),
      status: item.payment.status,
      history: item.payment.history ?? [],
    }));
  }, [paymentSummary]);

  const categoryOptions = useMemo(() => {
    const unique = new Set<FeeCategory>();
    summaryItems.forEach((item) => unique.add(item.category));
    return Array.from(unique);
  }, [summaryItems]);

  const filteredSummaryItems = useMemo(() => {
    if (selectedCategory === "all") {
      return summaryItems;
    }
    return summaryItems.filter((item) => item.category === selectedCategory);
  }, [summaryItems, selectedCategory]);

  const selectedPaymentDisplay = useMemo(() => {
    if (!selectedPaymentItem) return null;
    return (
      summaryItems.find(
        (item) => item.id === selectedPaymentItem.payment.id
      ) ?? null
    );
  }, [summaryItems, selectedPaymentItem]);

  const paymentHistoryRows = useMemo(() => {
    const rows = summaryItems.flatMap((item) =>
      item.history.map((history) => {
        const rawDate = history.payment_date || "";
        const time = new Date(rawDate).getTime();
        return {
          id: history.id,
          feeLabel: item.label,
          category: item.category,
          date: formatDate(rawDate),
          sortKey: Number.isNaN(time) ? 0 : time,
          amount: formatCurrency(history.amount),
          method: history.payment_method || "unknown",
          receipt: history.receipt_number || "—",
        };
      })
    );
    return rows.sort((a, b) => b.sortKey - a.sortKey);
  }, [summaryItems]);

  const hasClassSelected = Number.isFinite(watchedClass);
  const hasSectionSelected = Number.isFinite(watchedSection);
  const hasStudentSelected = Number.isFinite(watchedStudent);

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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="class">Class *</Label>
                  <Select
                    value={hasClassSelected ? String(watchedClass) : undefined}
                    onValueChange={(value) =>
                      paymentForm.setValue("class_id", Number(value))
                    }
                    disabled={classesLoading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          classesLoading ? "Loading classes..." : "Select class"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {classesLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading classes...
                        </SelectItem>
                      ) : classes.length ? (
                        classes.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id.toString()}>
                            {cls.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="empty" disabled>
                          No classes available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {classesLoading && (
                    <p className="flex items-center gap-2 text-xs text-blue-600">
                      <Spinner /> Loading classes...
                    </p>
                  )}
                  {paymentForm.formState.errors.class_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.class_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section">Section *</Label>
                  <Select
                    value={hasSectionSelected ? String(watchedSection) : undefined}
                    onValueChange={(value) =>
                      paymentForm.setValue("section_id", Number(value))
                    }
                    disabled={!hasClassSelected || sectionsLoading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          !hasClassSelected
                            ? "Select class first"
                            : sectionsLoading
                            ? "Loading sections..."
                            : "Select section"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {sectionsLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading sections...
                        </SelectItem>
                      ) : sections.length ? (
                        sections.map((section) => (
                          <SelectItem
                            key={section.id}
                            value={section.id.toString()}
                          >
                            {section.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="empty" disabled>
                          No sections available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {sectionsLoading && hasClassSelected && (
                    <p className="flex items-center gap-2 text-xs text-blue-600">
                      <Spinner /> Loading sections...
                    </p>
                  )}
                  {paymentForm.formState.errors.section_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.section_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="academic_year">Academic Year *</Label>
                  <Select
                    value={
                      Number.isFinite(watchedAcademicYear)
                        ? String(watchedAcademicYear)
                        : undefined
                    }
                    onValueChange={(value) =>
                      paymentForm.setValue("academic_year_id", Number(value))
                    }
                    disabled={academicYearsLoading || academicYears.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          academicYearsLoading
                            ? "Loading academic years..."
                            : "Select academic year"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {academicYearsLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading academic years...
                        </SelectItem>
                      ) : academicYears.length ? (
                        academicYears.map((year) => (
                          <SelectItem key={year.id} value={year.id.toString()}>
                            {year.year}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="empty" disabled>
                          No academic years available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {academicYearsLoading && (
                    <p className="flex items-center gap-2 text-xs text-blue-600">
                      <Spinner /> Loading academic years...
                    </p>
                  )}
                  {paymentForm.formState.errors.academic_year_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.academic_year_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="student">Student *</Label>
                  <Select
                    value={hasStudentSelected ? String(watchedStudent) : undefined}
                    onValueChange={(value) =>
                      paymentForm.setValue("student_id", Number(value))
                    }
                    disabled={!hasSectionSelected || studentsLoading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          !hasSectionSelected
                            ? "Select section first"
                            : studentsLoading
                            ? "Loading students..."
                            : "Select student"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {studentsLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading students...
                        </SelectItem>
                      ) : students.length ? (
                        students.map((student) => (
                          <SelectItem
                            key={student.id}
                            value={student.id.toString()}
                          >
                            {student.full_name} ({student.roll_number})
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="empty" disabled>
                          No students found
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {studentsLoading && hasSectionSelected && (
                    <p className="flex items-center gap-2 text-xs text-blue-600">
                      <Spinner /> Loading students...
                    </p>
                  )}
                  {paymentForm.formState.errors.student_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.student_id.message}
                    </p>
                  )}
                </div>
              </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fee_category">Fee Category</Label>
                  <Select
                    value={selectedCategory}
                    onValueChange={(value) =>
                      setSelectedCategory(value as FeeCategory | "all")
                    }
                    disabled={categoryOptions.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {categoryOptions.map((category) => (
                        <SelectItem key={category} value={category}>
                          {titleCase(category)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="payment_id">Fee Component *</Label>
                  <Select
                    value={
                      Number.isFinite(watchedPaymentId)
                        ? String(watchedPaymentId)
                        : undefined
                    }
                    onValueChange={(value) =>
                      paymentForm.setValue("payment_id", Number(value))
                    }
                    disabled={
                      summaryLoading ||
                      filteredSummaryItems.length === 0 ||
                      !hasStudentSelected
                    }
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          summaryLoading
                            ? "Loading fee components..."
                            : filteredSummaryItems.length === 0
                            ? "No fee components available"
                            : "Select fee component"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {summaryLoading ? (
                        <SelectItem value="loading" disabled>
                          Loading fee components...
                        </SelectItem>
                      ) : filteredSummaryItems.length ? (
                        filteredSummaryItems.map((item) => (
                          <SelectItem key={item.id} value={item.id.toString()}>
                            {item.label} - {item.outstanding}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="empty" disabled>
                          No fee components available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  {paymentForm.formState.errors.payment_id && (
                    <p className="text-sm text-red-600">
                      {paymentForm.formState.errors.payment_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount_paid">Amount *</Label>
                  <Input
                    id="amount_paid"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Enter amount to collect"
                    disabled={!Number.isFinite(watchedPaymentId)}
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
                    value={watchedPaymentMethod ?? undefined}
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

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="transaction_id">Transaction ID</Label>
                  <Input
                    id="transaction_id"
                    placeholder="Enter transaction or receipt reference (optional)"
                    {...paymentForm.register("transaction_id")}
                  />
                </div>
              </div>
              </div>

              <div className="space-y-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-blue-900">
                      Student & Summary
                    </h3>
                    {selectedStudent ? (
                      <div className="space-y-1 text-sm text-blue-700">
                        <p>
                          {selectedStudent.full_name} (
                          {selectedStudent.roll_number})
                        </p>
                        {selectedPaymentDisplay && (
                          <p>
                            Selected Fee: {selectedPaymentDisplay.label} -{" "}
                            {selectedPaymentDisplay.outstanding} remaining
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-blue-700">
                        Select a class, section, academic year, and student to
                        view summary details.
                      </p>
                    )}
                  </div>
                  {summaryLoading && (
                    <span className="flex items-center gap-2 text-sm text-blue-600">
                      <Spinner /> Updating summary...
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="rounded-md bg-white/60 p-3">
                    <p className="text-xs font-semibold uppercase text-blue-500">
                      Total Due
                    </p>
                    <p className="text-lg font-bold text-blue-900">
                      {formatCurrency(totalDue)}
                    </p>
                  </div>
                  <div className="rounded-md bg-white/60 p-3">
                    <p className="text-xs font-semibold uppercase text-blue-500">
                      Total Paid
                    </p>
                    <p className="text-lg font-bold text-blue-900">
                      {formatCurrency(totalPaid)}
                    </p>
                  </div>
                  <div className="rounded-md bg-white/60 p-3">
                    <p className="text-xs font-semibold uppercase text-blue-500">
                      Outstanding
                    </p>
                    <p className="text-lg font-bold text-blue-900">
                      {formatCurrency(totalOutstanding)}
                    </p>
                    {selectedPaymentDisplay && (
                      <p className="text-xs text-blue-700">
                        Selected ({selectedPaymentDisplay.label}):{" "}
                        {selectedPaymentDisplay.outstanding}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-blue-900">
                      Fee Breakdown
                    </h3>
                    <span className="text-xs uppercase tracking-wide text-blue-600">
                      Showing: {" "}
                      {selectedCategory === "all"
                        ? "All categories"
                        : titleCase(selectedCategory)}
                    </span>
                  </div>
                  {filteredSummaryItems.length ? (
                    <div className="space-y-2">
                      {filteredSummaryItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex flex-col gap-2 rounded-md border border-blue-100 bg-white/70 p-3 md:flex-row md:items-center md:justify-between"
                        >
                          <div className="text-sm text-blue-900">
                            <span className="font-semibold text-blue-900">
                              {item.label}
                            </span>
                            {item.term && (
                              <span className="ml-2 text-xs uppercase tracking-wide text-blue-600">
                                {item.term}
                              </span>
                            )}
                            <span className="ml-2 text-xs uppercase tracking-wide text-blue-500">
                              {titleCase(item.category)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-4 text-sm text-blue-800 md:text-right">
                            <span>Due: {item.due}</span>
                            <span>Paid: {item.paid}</span>
                            <span className="font-semibold">
                              Balance: {item.outstanding}
                            </span>
                            <span className="text-xs uppercase tracking-wide text-blue-500">
                              {titleCase(item.status)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-blue-700">
                      {summaryLoading
                        ? "Loading fee breakdown..."
                        : "No fee records available for the selected filters."}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-blue-900">Payment History</h3>
                  {paymentHistoryRows.length ? (
                    <div className="divide-y divide-blue-200 overflow-hidden rounded-md border border-blue-100 bg-white">
                      {paymentHistoryRows.map((entry) => (
                        <div
                          key={entry.id}
                          className="grid gap-2 p-3 text-sm text-blue-900 md:grid-cols-5"
                        >
                          <span className="font-medium md:col-span-2">
                            {entry.feeLabel} - {titleCase(entry.category)}
                          </span>
                          <span>{entry.date}</span>
                          <span>{titleCase(entry.method)}</span>
                          <span className="font-semibold">{entry.amount}</span>
                          <span className="text-xs text-blue-500 md:col-span-5">
                            Receipt: {entry.receipt}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-blue-700">
                      {summaryLoading
                        ? "Payment history will appear once the summary loads."
                        : "No payment history recorded yet."}
                    </p>
                  )}
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Recording Payment..." : "Record Payment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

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
                    value={
                      Number.isFinite(medicalForm.watch("student_id"))
                        ? String(medicalForm.watch("student_id"))
                        : undefined
                    }
                    onValueChange={(value) =>
                      medicalForm.setValue("student_id", Number(value))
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
                    value={medicalForm.watch("record_type")}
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
                    value={medicalForm.watch("severity")}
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
