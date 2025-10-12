"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UserPlus, GraduationCap, Users, Phone, User } from "lucide-react";
import { studentSchema, type StudentData } from "@/lib/validations";
import { studentsApi, classesApi } from "@/lib/api";
import type { Class, Section } from "@/types";
import { toast } from "sonner";
// StudentRegistrationForm.tsx - Add at the top
import { useApiErrorHandler } from "@/hooks/useApiErrorHandler";

export default function StudentRegistrationForm() {
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);

  // Inside the component
  const { handleApiError } = useApiErrorHandler();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
    setError, // Add setError from useForm
  } = useForm<StudentData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      email: "",
      father_phone: "",
    },
  });

  // Updated onSubmit
  // const onSubmit = async (data: StudentData) => {
  //   setLoading(true);
  //   try {
  //     await studentsApi.create(data);
  //     toast.success("Student registered successfully!");
  //     reset();
  //     setSections([]);
  //   } catch (error: any) {
  //     handleApiError(error, setError, "Registration failed. Please try again.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const selectedClassId = watch("class_id");

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadSections(selectedClassId);
      // Reset section when class changes
      setValue("section_id", undefined as any);
    }
  }, [selectedClassId, setValue]);

  const loadClasses = async () => {
    try {
      setLoading(true);
      const response = await classesApi.getAll();
      // Ensure we always get an array
      const classesData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.results)
        ? response.data.results
        : [];
      setClasses(classesData);
    } catch (error) {
      console.error("Error loading classes:", error);
      toast.error("Failed to load classes");
      setClasses([]); // Ensure we set an empty array on error
    } finally {
      setLoading(false);
    }
  };

  const loadSections = async (classId: number) => {
    try {
      const response = await classesApi.getSections(classId);
      // Ensure we always get an array
      const sectionsData = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.results)
        ? response.data.results
        : [];
      setSections(sectionsData);
    } catch (error) {
      console.error("Error loading sections:", error);
      toast.error("Failed to load sections");
      setSections([]); // Ensure we set an empty array on error
    }
  };

  // StudentRegistrationForm.tsx
  const onSubmit = async (data: StudentData) => {
    setLoading(true);
    try {
      await studentsApi.create(data);
      toast.success("Student registered successfully!");
      reset();
      setSections([]); // Clear sections when form is reset
    } catch (error: any) {
      console.error("Error registering student:", error);

      console.log("Error response:", error.response);
      console.log("Error response Data:", error.response.data);

      // Handle field-specific validation errors
      if (error.response?.data?.error) {
        // If it's a general error (like username taken)
        toast.error(error.response.data.error);
      } else if (error.response?.data) {
        // Handle field-specific errors from the API
        const apiErrors = error.response.data;

        console.log("Error apiErrors:", apiErrors);

        // Set errors for each field
        Object.keys(apiErrors).forEach((field) => {
          const fieldName = field as keyof StudentData;
          console.log("fieldName:", fieldName);
          if (fieldName in data) {
            setError(fieldName, {
              type: "manual",
              message: apiErrors[field],
            });
          }
        });

        // Show a general error if no specific field errors
        if (Object.keys(apiErrors).length === 0) {
          toast.error("Registration failed. Please check the form for errors.");
        }
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // const onSubmit = async (data: StudentData) => {
  //   setLoading(true);
  //   try {
  //     await studentsApi.create(data);
  //     toast.success("Student registered successfully!");
  //     reset();
  //     setSections([]); // Clear sections when form is reset
  //   } catch (error: any) {
  //     console.error("Error registering student:", error);
  //     const errorMessage =
  //       error.response?.data?.message ||
  //       error.response?.data?.detail ||
  //       "Registration failed";
  //     toast.error(errorMessage);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleClear = () => {
    reset();
    setSections([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Student Registration
          </h1>
          <p className="text-gray-600">
            Register a new student in the school management system
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Student Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2 flex items-center gap-2">
                <User className="h-4 w-4" />
                Personal Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    type="text"
                    placeholder="Enter student's first name"
                    {...register("first_name")}
                    className={errors.first_name ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.first_name && (
                    <p className="text-sm text-red-500">
                      {errors.first_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input
                    id="last_name"
                    type="text"
                    placeholder="Enter student's last name"
                    {...register("last_name")}
                    className={errors.last_name ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.last_name && (
                    <p className="text-sm text-red-500">
                      {errors.last_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="roll_number">Roll Number *</Label>
                  <Input
                    id="roll_number"
                    type="text"
                    placeholder="Enter roll number"
                    {...register("roll_number")}
                    className={errors.roll_number ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.roll_number && (
                    <p className="text-sm text-red-500">
                      {typeof errors.roll_number.message === "string"
                        ? errors.roll_number.message
                        : "Roll number is required"}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone_number">Student's Phone Number</Label>
                  <Input
                    id="phone_number"
                    type="tel"
                    placeholder="Enter student's phone number (optional)"
                    {...register("phone_number")}
                    className={errors.phone_number ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.phone_number && (
                    <p className="text-sm text-red-500">
                      {errors.phone_number.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Academic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2 flex items-center gap-2">
                <GraduationCap className="h-4 w-4" />
                Academic Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="class_id">Class *</Label>
                  <Select
                    onValueChange={(value) =>
                      setValue("class_id", Number.parseInt(value))
                    }
                    disabled={loading}
                  >
                    <SelectTrigger
                      className={errors.class_id ? "border-red-500" : ""}
                    >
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
                  {errors.class_id && (
                    <p className="text-sm text-red-500">
                      {errors.class_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="section_id">Section *</Label>
                  <Select
                    onValueChange={(value) =>
                      setValue("section_id", Number.parseInt(value))
                    }
                    disabled={loading || !selectedClassId}
                  >
                    <SelectTrigger
                      className={errors.section_id ? "border-red-500" : ""}
                    >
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
                  {errors.section_id && (
                    <p className="text-sm text-red-500">
                      {errors.section_id.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* Parent Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2 flex items-center gap-2">
                <Users className="h-4 w-4" />
                Parent Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="father_name">Father's Name *</Label>
                  <Input
                    id="father_name"
                    type="text"
                    placeholder="Enter father's full name"
                    {...register("father_name")}
                    className={errors.father_name ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.father_name && (
                    <p className="text-sm text-red-500">
                      {errors.father_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="father_phone">Father's Mobile Number *</Label>
                  <Input
                    id="father_phone"
                    type="tel"
                    placeholder="Enter father's mobile number"
                    {...register("father_phone")}
                    className={errors.father_phone ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.father_phone && (
                    <p className="text-sm text-red-500">
                      {errors.father_phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {/* Login Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2 flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Login Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username *</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username for student login"
                    {...register("username")}
                    className={errors.username ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.username && (
                    <p className="text-sm text-red-500">
                      {typeof errors.username.message === "string"
                        ? errors.username.message
                        : "Username is required"}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password for student login"
                    {...register("password")}
                    className={errors.password ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.password && (
                    <p className="text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter email address (optional)"
                    {...register("email")}
                    className={errors.email ? "border-red-500" : ""}
                    disabled={loading}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">
                      {typeof errors.email.message === "string"
                        ? errors.email.message
                        : "Invalid email format"}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <Alert>
              <UserPlus className="h-4 w-4" />
              <AlertDescription>
                Please ensure all required information is accurate. The username
                and password will be used by the student to access the system.
              </AlertDescription>
            </Alert>

            {errors.root && (
              <Alert variant="destructive">
                <AlertDescription>{errors.root.message}</AlertDescription>
              </Alert>
            )}
            {/* Action Buttons */}
            <div className="flex gap-4 pt-6 border-t">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Registering..." : "Register Student"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                disabled={loading}
                className="flex-1 bg-transparent"
              >
                Clear Form
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
