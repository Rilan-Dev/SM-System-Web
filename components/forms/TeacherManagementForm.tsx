"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { teachersApi } from "@/lib/api";
import {
  teacherSchema,
  TeacherUpdateFormData,
  teacherUpdateSchema,
  type TeacherData,
} from "@/lib/validations";
import type { Teacher, TeacherCreateData, TeacherUpdateData } from "@/types";
import {
  Plus,
  Search,
  Eye,
  Edit,
  X,
  GraduationCap,
  Loader2,
} from "lucide-react";

interface TeacherManagementFormProps {
  teachers: Teacher[];
  loadTeachers: () => void;
}

export default function TeacherManagementForm({
  teachers,
  loadTeachers,
}: TeacherManagementFormProps) {
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
  });

  // Forms
  const addForm = useForm<TeacherData>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      phone_number: "",
      father_or_husband_name: "",
      father_or_husband_phone: "",
      username: "",
      password: "",
      email: "",
    },
  });

  const editForm = useForm<TeacherUpdateFormData>({
    resolver: zodResolver(teacherUpdateSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      phone_number: "",
      father_or_husband_name: "",
      father_or_husband_phone: "",
      email: "",
    },
  });

  // Initialize filtered teachers
  useEffect(() => {
    setFilteredTeachers(Array.isArray(teachers) ? teachers : []);
  }, [teachers]);

  // Filter teachers
  useEffect(() => {
    let filtered = Array.isArray(teachers) ? teachers : [];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (teacher) =>
          teacher.full_name.toLowerCase().includes(searchLower) ||
          teacher.phone_number.includes(filters.search) ||
          (teacher.email && teacher.email.toLowerCase().includes(searchLower))
      );
    }

    setFilteredTeachers(filtered);
  }, [teachers, filters]);

  // Handle add teacher
  const handleAddTeacher = async (data: TeacherData) => {
    setSubmitting(true);
    try {
      const teacherData: TeacherCreateData = {
        first_name: data.first_name,
        last_name: data.last_name,
        phone_number: data.phone_number,
        father_or_husband_name: data.father_or_husband_name,
        father_or_husband_phone: data.father_or_husband_phone,
        username: data.username,
        password: data.password,
        email:
          data.email ||
          `${data.first_name.toLowerCase().replace(/\s+/g, ".")}@tnschool.com`,
      };

      await teachersApi.create(teacherData);
      toast.success("Teacher added successfully!");
      addForm.reset();
      setIsAddOpen(false);
      loadTeachers(); // Reload the data
    } catch (error: any) {
      console.error("Error adding teacher:", error);
      toast.error(error.response?.data?.message || "Failed to add teacher");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit teacher
  const handleEditTeacher = async (data: TeacherUpdateFormData) => {
    if (!selectedTeacher) return;
    setSubmitting(true);
    try {
      // Prepare API payload
      const payload: TeacherUpdateData = {
        first_name: data.first_name,
        last_name: data.last_name,
        phone_number: data.phone_number,
        father_or_husband_name: data.father_or_husband_name,
        father_or_husband_phone: data.father_or_husband_phone,
        email: data.email,
      };

      await teachersApi.update(selectedTeacher.id, payload);
      toast.success("Teacher updated successfully!");
      setIsEditOpen(false);
      setSelectedTeacher(null);
      loadTeachers(); // Reload the data
    } catch (error: any) {
      console.error("Error updating teacher:", error);
      toast.error(error.response?.data?.message || "Failed to update teacher");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle view
  const handleView = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setIsViewOpen(true);
  };

  // Handle edit dialog
  const handleEditDialog = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    console.log("Selected teacher:", teacher);
    editForm.reset({
      first_name: teacher.user_details?.first_name,
      last_name: teacher.user_details?.last_name,
      phone_number: teacher.phone_number,
      father_or_husband_name: teacher.father_or_husband_name,
      father_or_husband_phone: teacher.father_or_husband_phone,
      email: teacher.user_details?.email || "",
    });
    setIsEditOpen(true);
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: "",
    });
  };

  // Get filter summary
  const getFilterSummary = () => {
    if (filters.search) {
      return `Search: "${filters.search}"`;
    }
    return "All Teachers";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <GraduationCap className="h-8 w-8" />
            Teacher Management
          </h1>
          <p className="text-gray-600">
            Add new teachers and manage existing records
          </p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Teacher
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Teacher</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={addForm.handleSubmit(handleAddTeacher)}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  {...addForm.register("first_name")}
                  placeholder="Enter teacher name"
                />
                {addForm.formState.errors.first_name && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.first_name.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  {...addForm.register("last_name")}
                  placeholder="Enter teacher name"
                />
                {addForm.formState.errors.last_name && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.last_name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="phone_number">Phone Number *</Label>
                <Input
                  id="phone_number"
                  {...addForm.register("phone_number")}
                  placeholder="Enter 10-digit phone number"
                  maxLength={10}
                />
                {addForm.formState.errors.phone_number && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.phone_number.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="father_or_husband_name">
                  Father/Husband Name *
                </Label>
                <Input
                  id="father_or_husband_name"
                  {...addForm.register("father_or_husband_name")}
                  placeholder="Enter father/husband name"
                />
                {addForm.formState.errors.father_or_husband_name && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.father_or_husband_name.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="father_or_husband_phone">
                  Father/Husband Phone *
                </Label>
                <Input
                  id="father_or_husband_phone"
                  {...addForm.register("father_or_husband_phone")}
                  placeholder="Enter 10-digit phone number"
                  maxLength={10}
                />
                {addForm.formState.errors.father_or_husband_phone && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.father_or_husband_phone.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  {...addForm.register("username")}
                  placeholder="Enter username"
                />
                {addForm.formState.errors.username && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.username.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  {...addForm.register("password")}
                  placeholder="Enter password"
                />
                {addForm.formState.errors.password && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...addForm.register("email")}
                  placeholder="Enter email (optional)"
                />
                {addForm.formState.errors.email && (
                  <p className="text-sm text-red-600">
                    {addForm.formState.errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Teacher"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addForm.reset()}
                  className="flex-1"
                  disabled={submitting}
                >
                  Clear
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Teachers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search by Name, Phone, or Email</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search teachers..."
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      search: e.target.value,
                    }))
                  }
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button variant="outline" onClick={clearFilters}>
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>

          {/* Filter Summary */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              <span className="font-medium">Showing:</span> {getFilterSummary()}
              <span className="ml-2 font-medium">
                ({filteredTeachers.length} teachers)
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Teachers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Teachers List</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTeachers.length === 0 ? (
            <div className="text-center py-8">
              <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {filters.search
                  ? "No teachers found matching your search criteria."
                  : "No teachers found."}
              </p>
              {filters.search && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-2 bg-transparent"
                >
                  Clear search to see all teachers
                </Button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium">Name</th>
                    <th className="text-left p-3 font-medium">Phone</th>
                    <th className="text-left p-3 font-medium">Email</th>
                    <th className="text-left p-3 font-medium">
                      Father/Husband
                    </th>
                    <th className="text-left p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 font-medium">{teacher.full_name}</td>
                      <td className="p-3">{teacher.phone_number}</td>
                      <td className="p-3 text-sm text-gray-600">
                        {teacher.email || "N/A"}
                      </td>
                      <td className="p-3 text-sm">
                        {teacher.father_or_husband_name}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleView(teacher)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditDialog(teacher)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Teacher Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Teacher Details</DialogTitle>
          </DialogHeader>
          {selectedTeacher && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Full Name</Label>
                  <p className="font-medium">{selectedTeacher.full_name}</p>
                </div>
                <div>
                  <Label>Phone Number</Label>
                  <p className="font-medium">{selectedTeacher.phone_number}</p>
                </div>
                <div>
                  <Label>Email</Label>
                  <p className="font-medium">
                    {selectedTeacher.email || "N/A"}
                  </p>
                </div>
                <div>
                  <Label>Username</Label>
                  <p className="font-medium">
                    {selectedTeacher.user_details?.username || "N/A"}
                  </p>
                </div>
                <div>
                  <Label>Father/Husband Name</Label>
                  <p className="font-medium">
                    {selectedTeacher.father_or_husband_name}
                  </p>
                </div>
                <div>
                  <Label>Father/Husband Phone</Label>
                  <p className="font-medium">
                    {selectedTeacher.father_or_husband_phone}
                  </p>
                </div>
                <div>
                  <Label>Created At</Label>
                  <p className="font-medium">
                    {new Date(selectedTeacher.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label>Status</Label>
                  <p className="font-medium">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        selectedTeacher.user_details?.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {selectedTeacher.user_details?.is_active
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Teacher Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Teacher</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleEditTeacher)}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="edit_first_name">First Name *</Label>
              <Input
                id="edit_first_name"
                {...editForm.register("first_name")}
              />
              {editForm.formState.errors.first_name && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.first_name.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="edit_last_name">Last Name *</Label>
              <Input id="edit_last_name" {...editForm.register("last_name")} />
              {editForm.formState.errors.last_name && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.last_name.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="edit_phone_number">Phone Number *</Label>
              <Input
                id="edit_phone_number"
                {...editForm.register("phone_number")}
                maxLength={10}
              />
              {editForm.formState.errors.phone_number && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.phone_number.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="edit_father_or_husband_name">
                Father/Husband Name *
              </Label>
              <Input
                id="edit_father_or_husband_name"
                {...editForm.register("father_or_husband_name")}
              />
              {editForm.formState.errors.father_or_husband_name && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.father_or_husband_name.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="edit_father_or_husband_phone">
                Father/Husband Phone *
              </Label>
              <Input
                id="edit_father_or_husband_phone"
                {...editForm.register("father_or_husband_phone")}
                maxLength={10}
              />
              {editForm.formState.errors.father_or_husband_phone && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.father_or_husband_phone.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="edit_email">Email</Label>
              <Input
                id="edit_email"
                type="email"
                {...editForm.register("email")}
              />
              {editForm.formState.errors.email && (
                <p className="text-sm text-red-600">
                  {editForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditOpen(false)}
                className="flex-1"
                disabled={submitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
