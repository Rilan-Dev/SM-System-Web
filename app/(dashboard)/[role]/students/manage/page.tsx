"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, Edit, Plus, Filter, Loader2 } from "lucide-react";
import { studentsApi, classesApi, sectionsApi } from "@/lib/api";
import type { Student, Class, Section } from "@/types";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";
import { StudentUpdateFormData, studentUpdateSchema } from "@/lib/validations";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function ManageStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isViewMode, setIsViewMode] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [availableSections, setAvailableSections] = useState<Section[]>([]);

  const getAvailableSections = async (classId: string) => {
    if (classId === "all") {
      setAvailableSections([]);
      return;
    }

    try {
      const res = await classesApi.getSections(parseInt(classId));
      setAvailableSections(
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : []
      );
      console.log("Available sections:", res);
    } catch (error) {
      console.error("Error fetching sections:", error);
      toast.error("Failed to load sections");
    }
  };

  // Filter states
  const [filters, setFilters] = useState({
    class_id: "all",
    section_id: "all",
    search: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [students, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch students, classes, and sections
      const [studentsRes, classesRes, sectionsRes] = await Promise.all([
        studentsApi.getAll(),
        classesApi.getAll(),
        sectionsApi.getAll(),
      ]);

      setStudents(
        Array.isArray(studentsRes.data)
          ? studentsRes.data
          : studentsRes.data
          ? [studentsRes.data]
          : []
      );
      console.log("studentsRes.data ", studentsRes.data);
      setClasses(
        Array.isArray(classesRes.data)
          ? classesRes.data
          : classesRes.data
          ? [classesRes.data]
          : []
      );
      console.log("classesRes.data.results ", classesRes.data);
      setSections(sectionsRes.data.results ?? []);
      console.log("sectionsRes.data.results ", sectionsRes.data.results);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load student data");
    } finally {
      console.log("Fetched students:", students);
      console.log("Fetched classes:", classes);
      console.log("Fetched sections:", sections);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...students];

    console.log("Applying filters:", filtered);

    // Apply class filter
    if (filters.class_id !== "all") {
      filtered = filtered.filter(
        (student) => student.class_id?.toString() === filters.class_id
      );
    }

    // Apply section filter
    if (filters.section_id !== "all") {
      filtered = filtered.filter(
        (student) =>
          student.section_details?.id?.toString() === filters.section_id
      );
    }

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (student) =>
          student.full_name?.toLowerCase().includes(searchLower) ||
          student.roll_number?.toLowerCase().includes(searchLower) ||
          student.father_name?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredStudents(filtered);
  };

  const handleFilterChange = async (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));

    console.log("Filter changed:", key, value);
    if (key === "class_id") {
      setFilters((prev) => ({ ...prev, section_id: "all" }));
      await getAvailableSections(value); // fetch sections for selected class
    }
  };

  const clearFilters = () => {
    setFilters({
      class_id: "all",
      section_id: "all",
      search: "",
    });
  };

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setIsViewMode(true);
    setIsDialogOpen(true);
  };

  const handleEditStudent = async (student: Student) => {
    setSelectedStudent(student);

    // Fetch sections for the student's class
    await getAvailableSections(student.class_id?.toString() ?? "all");

    // Populate form
    editForm.reset({
      first_name: student.user_details?.first_name,
      last_name: student.user_details?.last_name,
      father_name: student.father_name,
      father_phone: student.father_phone,
      class_id: student.class_id?.toString() || "all",
      section_id: student.section_id?.toString() || "all",
    });

    setIsViewMode(false);
    setIsDialogOpen(true);
  };

  const handleStudentUpdate = async (data: StudentUpdateFormData) => {
    if (!selectedStudent) return;

    try {
      await studentsApi.update(selectedStudent.id, {
        first_name: data.first_name,
        last_name: data.last_name,
        father_name: data.father_name,
        father_phone: data.father_phone,
        class_id: parseInt(data.class_id),
        section_id: parseInt(data.section_id),
      });

      toast.success("Student updated successfully");
      fetchData();
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error updating student:", error);
      toast.error("Failed to update student");
    }
  };

  const editForm = useForm<StudentUpdateFormData>({
    resolver: zodResolver(studentUpdateSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      father_name: "",
      father_phone: "",
      class_id: "all",
      section_id: "all",
    },
  });

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Manage Students</h1>
            <p className="text-gray-600">View and edit student information</p>
          </div>
          <Button
            onClick={() => (window.location.href = "/admin/students/register")}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Student
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="class-filter">Class</Label>
                <Select
                  value={filters.class_id}
                  onValueChange={(value) =>
                    handleFilterChange("class_id", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {classes.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id.toString()}>
                        {cls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="section-filter">Section</Label>
                <Select
                  value={filters.section_id}
                  onValueChange={(value) =>
                    handleFilterChange("section_id", value)
                  }
                  disabled={filters.class_id === "all"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Section" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sections</SelectItem>
                    {availableSections.map((section) => (
                      <SelectItem
                        key={section.id}
                        value={section.id.toString()}
                      >
                        {section.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by name or roll number..."
                    value={filters.search}
                    onChange={(e) =>
                      handleFilterChange("search", e.target.value)
                    }
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full bg-transparent"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing {filteredStudents.length} of {students.length} students
          </p>
          <Badge variant="secondary">Total: {students.length}</Badge>
        </div>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Students List</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredStudents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No students found matching your criteria.
                </p>
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="mt-4 bg-transparent"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Roll Number</th>
                      <th className="text-left p-4 font-medium">Name</th>
                      <th className="text-left p-4 font-medium">Class</th>
                      <th className="text-left p-4 font-medium">Section</th>
                      <th className="text-left p-4 font-medium">
                        Father's Name
                      </th>
                      <th className="text-left p-4 font-medium">Phone</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-4 font-mono">{student.roll_number}</td>
                        <td className="p-4 font-medium">{student.full_name}</td>
                        <td className="p-4">
                          {student.class_details?.name || "N/A"}
                        </td>
                        <td className="p-4">
                          {student.section_details?.name || "N/A"}
                        </td>
                        <td className="p-4">{student.father_name}</td>
                        <td className="p-4">{student.father_phone}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewStudent(student)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditStudent(student)}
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

        {/* Student View/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {isViewMode ? "View Student" : "Edit Student"}
              </DialogTitle>
            </DialogHeader>
            {selectedStudent && (
              <div className="space-y-4">
                {isViewMode ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Name</Label>
                      <p className="font-medium">{selectedStudent.full_name}</p>
                    </div>
                    <div>
                      <Label>Roll Number</Label>
                      <p className="font-medium">
                        {selectedStudent.roll_number}
                      </p>
                    </div>
                    <div>
                      <Label>Class</Label>
                      <p className="font-medium">
                        {selectedStudent.class_details?.name}
                      </p>
                    </div>
                    <div>
                      <Label>Section</Label>
                      <p className="font-medium">
                        {selectedStudent.section_details?.name}
                      </p>
                    </div>
                    <div>
                      <Label>Father's Name</Label>
                      <p className="font-medium">
                        {selectedStudent.father_name}
                      </p>
                    </div>
                    <div>
                      <Label>Father's Phone</Label>
                      <p className="font-medium">
                        {selectedStudent.father_phone}
                      </p>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={editForm.handleSubmit(handleStudentUpdate)}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>First Name</Label>
                        <Input {...editForm.register("first_name")} />
                        {editForm.formState.errors.first_name && (
                          <p className="text-sm text-red-600">
                            {editForm.formState.errors.first_name.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>Last Name</Label>
                        <Input {...editForm.register("last_name")} />
                        {editForm.formState.errors.last_name && (
                          <p className="text-sm text-red-600">
                            {editForm.formState.errors.last_name.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>Father's Name</Label>
                        <Input {...editForm.register("father_name")} />
                        {editForm.formState.errors.father_name && (
                          <p className="text-sm text-red-600">
                            {editForm.formState.errors.father_name.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label>Father's Phone</Label>
                        <Input
                          {...editForm.register("father_phone")}
                          maxLength={10}
                        />
                        {editForm.formState.errors.father_phone && (
                          <p className="text-sm text-red-600">
                            {editForm.formState.errors.father_phone.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label>Class</Label>
                        <Select
                          value={editForm.watch("class_id")}
                          onValueChange={(value) => {
                            editForm.setValue("class_id", value);
                            editForm.setValue("section_id", "all"); // Reset section on class change
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Class" />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map((cls) => (
                              <SelectItem
                                key={cls.id}
                                value={cls.id.toString()}
                              >
                                {cls.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Section</Label>
                        <Select
                          value={editForm.watch("section_id")}
                          onValueChange={(value) =>
                            editForm.setValue("section_id", value)
                          }
                          disabled={editForm.watch("class_id") === "all"}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select Section" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableSections.map((section) => (
                              <SelectItem
                                key={section.id}
                                value={section.id.toString()}
                              >
                                {section.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit">Update Student</Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
