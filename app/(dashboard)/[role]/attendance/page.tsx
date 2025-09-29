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
import { Label } from "@/components/ui/label";
import {
  ClipboardList,
  Calendar,
  Users,
  GraduationCap,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BarChart3,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { attendanceApi, classesApi, sectionsApi } from "@/lib/api";
import type { Class, Section } from "@/types";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";
import router from "next/router";

interface AttendanceRecord {
  id: number;
  user_details: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
  date: string;
  status: "present" | "absent" | "half_day";
  notes?: string;
}

interface AttendanceSummary {
  total_students: number;
  present: number;
  absent: number;
  half_day: number;
  percentage: number;
}

export default function PrincipalAttendance() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary>(
    {
      total_students: 0,
      present: 0,
      absent: 0,
      half_day: 0,
      percentage: 0,
    }
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    class_id: "all",
    section_id: "all",
    user_type: "student",
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (classes.length > 0) {
      fetchAttendanceData();
    }
  }, [filters, classes]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [classesRes, sectionsRes] = await Promise.allSettled([
        classesApi.getAll(),
        sectionsApi.getAll(),
      ]);

      if (classesRes.status === "fulfilled") {
        setClasses(classesRes.value.data.results || []);
      }

      if (sectionsRes.status === "fulfilled") {
        setSections(sectionsRes.value.data.results || []);
      }
    } catch (err) {
      console.error("Error fetching initial data:", err);
      setError("Failed to load initial data");
      toast.error("Failed to load initial data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      setError(null);

      const params: any = {
        date: filters.date,
        user_type: filters.user_type,
      };

      if (filters.class_id !== "all") {
        params.class_id = filters.class_id;
      }

      if (filters.section_id !== "all") {
        params.section_id = filters.section_id;
      }

      const [attendanceRes, summaryRes] = await Promise.allSettled([
        attendanceApi.getAll(params),
        attendanceApi.getAttendanceSummary(params),
      ]);

      if (attendanceRes.status === "fulfilled") {
        setAttendanceRecords(
          (attendanceRes.value.data.results || [])
            .filter((record: any) => record.user_details !== undefined)
            .map((record: any) => ({
              ...record,
              user_details: {
                id: record.user_details.id,
                username: record.user_details.username,
                first_name: record.user_details.first_name,
                last_name: record.user_details.last_name,
              },
            }))
        );
      }

      if (summaryRes.status === "fulfilled") {
        const summaryData = summaryRes.value.data.results || [];
        const summary = calculateSummary(summaryData);
        setAttendanceSummary(summary);
      }
    } catch (err) {
      console.error("Error fetching attendance data:", err);
      setError("Failed to load attendance data");
      toast.error("Failed to load attendance data");
    }
  };

  const calculateSummary = (data: any[]): AttendanceSummary => {
    const present = data.filter((record) => record.status === "present").length;
    const absent = data.filter((record) => record.status === "absent").length;
    const half_day = data.filter(
      (record) => record.status === "half_day"
    ).length;
    const total_students = present + absent + half_day;
    const percentage =
      total_students > 0 ? Math.round((present / total_students) * 100) : 0;

    return {
      total_students,
      present,
      absent,
      half_day,
      percentage,
    };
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

  // Get sections for selected class
  const getAvailableSections = () => {
    if (filters.class_id === "all") return [];
    return sections.filter(
      (section) => section.class_id?.toString() === filters.class_id
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Present
          </Badge>
        );
      case "absent":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Absent
          </Badge>
        );
      case "half_day":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Half Day
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-lg"></div>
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
              Attendance Overview
            </h1>
            <p className="text-gray-600 mt-1">
              Monitor and analyze attendance across the school
            </p>
          </div>
          <Button onClick={fetchAttendanceData} variant="outline">
            Refresh
          </Button>
          <Button
            onClick={() => router.push("/dashboard/attendance/new")}
            variant="outline"
          >
            Attendance
          </Button>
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
              <Calendar className="h-5 w-5" />
              Attendance Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <Label htmlFor="date-filter">Date</Label>
                <input
                  id="date-filter"
                  type="date"
                  value={filters.date}
                  onChange={(e) => handleFilterChange("date", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <Label htmlFor="user-type-filter">Type</Label>
                <Select
                  value={filters.user_type}
                  onValueChange={(value) =>
                    handleFilterChange("user_type", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Students
                      </div>
                    </SelectItem>
                    <SelectItem value="teacher">
                      <div className="flex items-center">
                        <GraduationCap className="h-4 w-4 mr-2" />
                        Teachers
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="class-filter">Class</Label>
                <Select
                  value={filters.class_id}
                  onValueChange={(value) =>
                    handleFilterChange("class_id", value)
                  }
                  disabled={filters.user_type === "teacher"}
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
                  disabled={
                    filters.class_id === "all" ||
                    filters.user_type === "teacher"
                  }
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

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    setFilters({
                      date: new Date().toISOString().split("T")[0],
                      class_id: "all",
                      section_id: "all",
                      user_type: "student",
                    })
                  }
                  className="w-full"
                >
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {attendanceSummary.total_students}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-blue-50">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Present</p>
                  <p className="text-2xl font-bold text-green-600">
                    {attendanceSummary.present}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-green-50">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Absent</p>
                  <p className="text-2xl font-bold text-red-600">
                    {attendanceSummary.absent}
                  </p>
                </div>
                <div className="p-3 rounded-full bg-red-50">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    Attendance Rate
                  </p>
                  <p className="text-2xl font-bold text-blue-600">
                    {attendanceSummary.percentage}%
                  </p>
                  <div className="flex items-center mt-1">
                    {attendanceSummary.percentage >= 80 ? (
                      <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                    )}
                    <span
                      className={`text-xs ${
                        attendanceSummary.percentage >= 80
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {attendanceSummary.percentage >= 80
                        ? "Good"
                        : "Needs Attention"}
                    </span>
                  </div>
                </div>
                <div className="p-3 rounded-full bg-purple-50">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Records Table */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Records</CardTitle>
            <CardDescription>
              Detailed attendance records for{" "}
              {new Date(filters.date).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {attendanceRecords.length === 0 ? (
              <div className="text-center py-8">
                <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  No attendance records found for the selected criteria.
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Try adjusting your filters or check if attendance has been
                  marked.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceRecords.map((record) => (
                      <TableRow key={record.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {record.user_details.first_name}{" "}
                          {record.user_details.last_name}
                        </TableCell>
                        <TableCell>{record.user_details.username}</TableCell>
                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                        <TableCell>
                          {new Date(record.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{record.notes || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
