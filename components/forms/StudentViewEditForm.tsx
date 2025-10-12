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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Save, X, Eye, Edit } from "lucide-react";
import { studentSchema, type StudentData } from "@/lib/validations";
import { studentsApi, classesApi } from "@/lib/api";
import type { Student, Class, Section } from "@/types";
import { toast } from "sonner";

interface StudentViewEditFormProps {
  student: Student | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
  mode: "view" | "edit";
}

export default function StudentViewEditForm({
  student,
  isOpen,
  onClose,
  onUpdate,
  mode,
}: StudentViewEditFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<StudentData>({
    resolver: zodResolver(studentSchema),
  });

  const selectedClassId = watch("class_id");

  useEffect(() => {
    if (isOpen) {
      loadClasses();
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedClassId) {
      loadSections(selectedClassId);
    }
  }, [selectedClassId]);

  useEffect(() => {
    if (student && isOpen) {
      reset({
        full_name: student.full_name,
        roll_number: student.roll_number,
        class_id: student.class_id,
        section_id: student.section_id,
        father_name: student.father_name,
        father_phone: student.father_phone,
        phone_number: student.phone_number || "",
        username: student.user_details?.username || "",
        password: "", // Don't populate password for security
        email: student.user_details?.email || "",
      });
    }
  }, [student, isOpen, reset]);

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

  const onSubmit = async (data: StudentData) => {
    if (!student) return;

    setIsLoading(true);
    try {
      // Remove password from update data if it's empty
      const updateData: Partial<StudentData> = { ...data };
      if (!updateData.password) {
        delete (updateData as any).password;
      }

      await studentsApi.update(student.id, updateData);
      toast.success("Student updated successfully!");
      onUpdate();
      onClose();
    } catch (error: any) {
      console.error("Error updating student:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Update failed";
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  if (!student) return null;

  const getClassName = (classId: number) => {
    return classes.find((c) => c.id === classId)?.name || "Unknown";
  };

  const getSectionName = (sectionId: number) => {
    return sections.find((s) => s.id === sectionId)?.name || "Unknown";
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === "view" ? (
              <>
                <Eye className="h-5 w-5" />
                View Student Details
              </>
            ) : (
              <>
                <Edit className="h-5 w-5" />
                Edit Student Details
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {mode === "view"
              ? "Student information and details"
              : "Update student information and save changes"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  type="text"
                  {...register("full_name")}
                  className={errors.full_name ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
                />
                {errors.full_name && (
                  <p className="text-sm text-red-500">
                    {errors.full_name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="roll_number">Roll Number</Label>
                <Input
                  id="roll_number"
                  type="text"
                  {...register("roll_number")}
                  className={errors.roll_number ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
                />
                {errors.roll_number && (
                  <p className="text-sm text-red-500">
                    {errors.roll_number.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone_number">Student's Mobile Number</Label>
                <Input
                  id="phone_number"
                  type="tel"
                  {...register("phone_number")}
                  className={errors.phone_number ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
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
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Academic Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="class_id">Class</Label>
                {mode === "view" ? (
                  <Input
                    value={getClassName(student.class_id)}
                    disabled
                    readOnly
                  />
                ) : (
                  <Select
                    onValueChange={(value) =>
                      setValue("class_id", Number.parseInt(value))
                    }
                    defaultValue={student.class_id.toString()}
                    disabled={isLoading}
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
                )}
                {errors.class_id && (
                  <p className="text-sm text-red-500">
                    {errors.class_id.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="section_id">Section</Label>
                {mode === "view" ? (
                  <Input
                    value={getSectionName(student.section_id)}
                    disabled
                    readOnly
                  />
                ) : (
                  <Select
                    onValueChange={(value) =>
                      setValue("section_id", Number.parseInt(value))
                    }
                    defaultValue={student.section_id.toString()}
                    disabled={isLoading || !selectedClassId}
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
                )}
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
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Parent Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="father_name">Father's Name</Label>
                <Input
                  id="father_name"
                  type="text"
                  {...register("father_name")}
                  className={errors.father_name ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
                />
                {errors.father_name && (
                  <p className="text-sm text-red-500">
                    {errors.father_name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="father_phone">Father's Mobile Number</Label>
                <Input
                  id="father_phone"
                  type="tel"
                  {...register("father_phone")}
                  className={errors.father_phone ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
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
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
              Login Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  {...register("username")}
                  className={errors.username ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
                />
                {errors.username && (
                  <p className="text-sm text-red-500">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  className={errors.email ? "border-red-500" : ""}
                  disabled={mode === "view" || isLoading}
                  readOnly={mode === "view"}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>

              {mode === "edit" && (
                <div className="space-y-2">
                  <Label htmlFor="password">
                    New Password (Leave blank to keep current)
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    {...register("password")}
                    className={errors.password ? "border-red-500" : ""}
                    disabled={isLoading}
                    placeholder="Enter new password or leave blank"
                  />
                  {errors.password && (
                    <p className="text-sm text-red-500">
                      {errors.password.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-2 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              <X className="mr-2 h-4 w-4" />
              {mode === "view" ? "Close" : "Cancel"}
            </Button>

            {mode === "edit" && (
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Update Student
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
