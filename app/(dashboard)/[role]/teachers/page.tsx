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
  GraduationCap,
  Search,
  Eye,
  AlertTriangle,
  Phone,
  Mail,
  Calendar,
  User,
  UserCheck,
  UserX,
} from "lucide-react";
import { teachersApi } from "@/lib/api";
import type { Teacher } from "@/types";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";

export default function PrincipalTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchTeachers();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [teachers, searchTerm]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await teachersApi.getAll({ page_size: 1000 });
      setTeachers(response.data.results || []);
    } catch (err) {
      console.error("Error fetching teachers:", err);
      setError("Failed to load teacher data");
      toast.error("Failed to load teacher data");
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...teachers];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (teacher) =>
          teacher.full_name?.toLowerCase().includes(searchLower) ||
          teacher.user_details?.username?.toLowerCase().includes(searchLower) ||
          teacher.phone_number?.includes(searchTerm) ||
          teacher.subject?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredTeachers(filtered);
  };

  const handleViewTeacher = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setIsViewDialogOpen(true);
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
              Teacher Management
            </h1>
            <p className="text-gray-600 mt-1">
              View and monitor teacher information
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="secondary">Total: {teachers.length}</Badge>
            <Button onClick={fetchTeachers} variant="outline">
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

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle>Search Teachers</CardTitle>
            <CardDescription>
              Find teachers by name, username, phone, or subject
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search teachers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => setSearchTerm("")}
                disabled={!searchTerm}
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing {filteredTeachers.length} of {teachers.length} teachers
          </p>
        </div>

        {/* Teachers Table */}
        <Card>
          <CardHeader>
            <CardTitle>Teachers List</CardTitle>
            <CardDescription>Complete list of school teachers</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredTeachers.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchTerm
                    ? "No teachers found matching your search."
                    : "No teachers available."}
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSearchTerm("")}
                  className="mt-4"
                  disabled={!searchTerm}
                >
                  Clear Search
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTeachers.map((teacher) => (
                      <TableRow key={teacher.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {teacher.full_name}
                        </TableCell>
                        <TableCell>
                          {teacher.user_details?.username || "N/A"}
                        </TableCell>
                        <TableCell>{teacher.phone_number}</TableCell>
                        <TableCell>
                          {teacher.user_details?.email || "N/A"}
                        </TableCell>
                        <TableCell>{teacher.subject || "N/A"}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              teacher.user_details?.is_active
                                ? "default"
                                : "secondary"
                            }
                          >
                            {teacher.user_details?.is_active ? (
                              <>
                                <UserCheck className="h-3 w-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <UserX className="h-3 w-3 mr-1" />
                                Inactive
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewTeacher(teacher)}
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

        {/* Teacher View Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Teacher Details</DialogTitle>
              <DialogDescription>
                Complete information about the teacher
              </DialogDescription>
            </DialogHeader>
            {selectedTeacher && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Full Name
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <User className="h-4 w-4 mr-2" />
                      {selectedTeacher.full_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Username
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedTeacher.user_details?.username || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Phone Number
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <Phone className="h-4 w-4 mr-2" />
                      {selectedTeacher.phone_number}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Email
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <Mail className="h-4 w-4 mr-2" />
                      {selectedTeacher.user_details?.email || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Subject
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedTeacher.subject || "N/A"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Status
                    </Label>
                    <Badge
                      variant={
                        selectedTeacher.user_details?.is_active
                          ? "default"
                          : "secondary"
                      }
                      className="mt-1"
                    >
                      {selectedTeacher.user_details?.is_active ? (
                        <>
                          <UserCheck className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : (
                        <>
                          <UserX className="h-3 w-3 mr-1" />
                          Inactive
                        </>
                      )}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Father/Husband Name
                    </Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedTeacher.father_or_husband_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Father/Husband Phone
                    </Label>
                    <p className="text-sm font-medium flex items-center mt-1">
                      <Phone className="h-4 w-4 mr-2" />
                      {selectedTeacher.father_or_husband_phone}
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-500">
                    Registration Date
                  </Label>
                  <p className="text-sm font-medium flex items-center mt-1">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(selectedTeacher.created_at).toLocaleDateString()}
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
