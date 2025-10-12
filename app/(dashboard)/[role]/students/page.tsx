"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Users,
  Search,
  Eye,
  Filter,
  AlertTriangle,
  Phone,
  Mail,
  Calendar,
  BookOpen,
  User,
} from "lucide-react";
import { studentsApi, classesApi, sectionsApi } from "@/lib/api";
import type { Student, Class, Section } from "@/types";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";

export default function PrincipalStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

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
      setError(null);

      const [studentsRes, classesRes, sectionsRes] = await Promise.allSettled([
        studentsApi.getAll({ page_size: 1000 }),
        classesApi.getAll(),
        sectionsApi.getAll(),
      ]);

      if (studentsRes.status === "fulfilled") {
        setStudents(studentsRes.value.data || []);
      }

      if (classesRes.status === "fulfilled") {
        setClasses(classesRes.value.data || []);
      }

      if (sectionsRes.status === "fulfilled") {
        setSections(sectionsRes.value.data.results || []);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load student data");
      toast.error("Failed to load student data");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...students];

    // Apply class filter
    if (filters.class_id !== "all") {
      filtered = filtered.filter(
        (student) => student.class_id?.toString() === filters.class_id
      );
    }

    // Apply section filter
    if (filters.section_id !== "all") {
      filtered = filtered.filter(
        (student) => student.section_id?.toString() === filters.section_id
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

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));

    // Reset section when class changes
    if (key === "class_id") {
      setFilters((prev) => ({
        ...prev,
        section_id: "all",
      }));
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
    setIsViewDialogOpen(true);
  };

  // Get sections for selected class
  const getAvailableSections = () => {
    if (filters.class_id === "all") return [];
    return sections.filter(
      (section) => section.class_id?.toString() === filters.class_id
    );
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Student Management
            </h1>
            <p className="text-gray-600 mt-1">
              View and monitor student information
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="secondary">Total: {students.length}</Badge>
            <Button onClick={fetchData} variant="outline">
              Refresh
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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
                    {getAvailableSections().map((section) => (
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
        </div>

        {/* Students Table */}
        <Card>
          <CardHeader>
            <CardTitle>Students List</CardTitle>
            <CardDescription>
              Complete list of enrolled students
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredStudents.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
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
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Roll Number</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead>Father's Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id} className="hover:bg-gray-50">
                        <TableCell className="font-mono">
                          {student.roll_number}
                        </TableCell>
                        <TableCell className="font-medium">
                          {student.full_name}
                        </TableCell>
                        <TableCell>
                          {student.class_details?.name || "N/A"}
                        </TableCell>
                        <TableCell>
                          {student.section_details?.name || "N/A"}
                        </TableCell>
                        <TableCell>{student.father_name}</TableCell>
                        <TableCell>{student.father_phone}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewStudent(student)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Student View Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Student Details</DialogTitle>
              <DialogDescription>
                Complete information about the student
              </DialogDescription>
            </DialogHeader>
            {selectedStudent && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Full Name
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <User className="h-4 w-4 mr-2" />
                      {selectedStudent.full_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Roll Number
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedStudent.roll_number}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Class
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <BookOpen className="h-4 w-4 mr-2" />
                      {selectedStudent.class_details?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Section
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedStudent.section_details?.name || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Father's Name
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedStudent.father_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Father's Phone
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <Phone className="h-4 w-4 mr-2" />
                      {selectedStudent.father_phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Username
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedStudent.user_details?.username || "N/A"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Email
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <Mail className="h-4 w-4 mr-2" />
                      {selectedStudent.user_details?.email || "N/A"}
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-500">
                    Registration Date
                  </Label>
                  <p className="text-sm font-medium flex items-center mt-1">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(selectedStudent.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
