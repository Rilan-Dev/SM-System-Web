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
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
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
  Download,
  Filter,
  Loader2,
  Search,
} from "lucide-react";
import { attendanceApi, classesApi, sectionsApi } from "@/lib/api";
import type { Class, Section } from "@/types";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";

interface AttendanceRecord {
  id: number;
  user_details: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
  date: string;
  status: "present" | "absent" | "half_day" | "leave";
  type: "student" | "teacher";
  remarks?: string;
}

interface AttendanceSummary {
  id: number;
  user_details: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
  month: number;
  year: number;
  total_days: number;
  present_days: number;
  absent_days: number;
  half_days: number;
  leave_days: number;
  attendance_percentage: number;
}

interface AnalyticsData {
  analytics: {
    total_records: number;
    present_count: number;
    absent_count: number;
    half_day_count: number;
    leave_count: number;
    attendance_percentage: number;
  };
  summary_data: AttendanceSummary[];
  recent_attendance: AttendanceRecord[];
  filters: any;
}

interface TrendAnalytics {
  monthly_trends?: Array<{
    month: number;
    year: number;
    total_days: number;
    present_days: number;
    percentage: number;
  }>;
  user_type_analytics?: {
    students: {
      total: number;
      present: number;
      percentage: number;
    };
    teachers: {
      total: number;
      present: number;
      percentage: number;
    };
  };
  status_distribution?: {
    present: number;
    absent: number;
    half_day: number;
    leave: number;
  };
}

const COLORS = {
  present: '#10b981',
  absent: '#ef4444',
  half_day: '#f59e0b',
  leave: '#6b7280',
  students: '#3b82f6',
  teachers: '#8b5cf6'
};

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export default function AttendanceReports() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [trendAnalytics, setTrendAnalytics] = useState<TrendAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingSections, setLoadingSections] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);

  // Filter states
  const [filters, setFilters] = useState({
    date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    date_to: new Date().toISOString().split("T")[0],
    user_type: "all",
    class_id: "all",
    section_id: "all",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  // Filter records based on search term
  useEffect(() => {
    if (analyticsData?.recent_attendance) {
      const filtered = analyticsData.recent_attendance.filter(record =>
        searchInAttendanceRecord(record, searchTerm)
      );
      setFilteredRecords(filtered);
    }
  }, [analyticsData, searchTerm]);

  // Fetch classes on component mount
  useEffect(() => {
    fetchClasses();
  }, []);

  // Fetch sections when class is selected
  useEffect(() => {
    if (filters.class_id && filters.class_id !== "all") {
      fetchSections(parseInt(filters.class_id));
    } else {
      setSections([]);
      // Reset section filter when class is changed to "all"
      setFilters(prev => ({ ...prev, section_id: "all" }));
    }
  }, [filters.class_id]);

  // Fetch data when filters change
  useEffect(() => {
    if (classes.length > 0) {
      fetchAttendanceData();
    }
  }, [filters, classes]);

  const searchInAttendanceRecord = (record: AttendanceRecord, searchTerm: string): boolean => {
    if (!searchTerm.trim()) return true;

    const searchLower = searchTerm.toLowerCase();
    return (
      record.user_details.first_name.toLowerCase().includes(searchLower) ||
      record.user_details.last_name.toLowerCase().includes(searchLower) ||
      record.user_details.username.toLowerCase().includes(searchLower) ||
      record.status.toLowerCase().includes(searchLower) ||
      record.type.toLowerCase().includes(searchLower) ||
      record.date.includes(searchTerm) ||
      (record.remarks && record.remarks.toLowerCase().includes(searchLower)) ||
      // Search in full name
      `${record.user_details.first_name} ${record.user_details.last_name}`.toLowerCase().includes(searchLower)
    );
  };

  const fetchClasses = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await classesApi.getAll();
      console.log("Classes API response:", response.data);

      // Handle different response formats
      const classesData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];

      setClasses(classesData);

      if (classesData.length === 0) {
        toast.info("No classes found");
      }
    } catch (err) {
      console.error("Error fetching classes:", err);
      setError("Failed to load classes");
      toast.error("Failed to load classes");
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSections = async (classId: number) => {
    try {
      setLoadingSections(true);
      console.log("Fetching sections for class:", classId);

      const response = await classesApi.getSections(classId);
      console.log("Sections API response:", response.data);

      // Handle different response formats
      const sectionsData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];

      setSections(sectionsData);

      if (sectionsData.length === 0) {
        toast.info("No sections found for this class");
        // Reset section filter if no sections available
        setFilters(prev => ({ ...prev, section_id: "all" }));
      }
    } catch (err) {
      console.error("Error fetching sections:", err);
      toast.error("Failed to load sections");
      setSections([]);
    } finally {
      setLoadingSections(false);
    }
  };

  const fetchAttendanceData = async () => {
    try {
      setError(null);
      setLoading(true);
      setSearchTerm(""); // Reset search when new data is fetched

      const params: any = {};

      // Add filters to params if they're not "all"
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof typeof filters] !== "all" && filters[key as keyof typeof filters] !== "") {
          params[key] = filters[key as keyof typeof filters];
        }
      });

      console.log("Fetching reports with params:", params);

      const [reportsRes, analyticsRes] = await Promise.allSettled([
        attendanceApi.getReports(params),
        attendanceApi.getAnalytics(params), // Pass filters to analytics too
      ]);

      if (reportsRes.status === "fulfilled") {
        setAnalyticsData(reportsRes.value.data);
        console.log("Reports data:", reportsRes.value.data);
      } else {
        console.error("Reports API failed:", reportsRes.reason);
        throw new Error("Failed to fetch reports");
      }

      if (analyticsRes.status === "fulfilled") {
        setTrendAnalytics(analyticsRes.value.data);
        console.log("Analytics data:", analyticsRes.value.data);
      } else {
        console.error("Analytics API failed:", analyticsRes.reason);
        // Don't throw error for analytics, as reports are more critical
      }

    } catch (err) {
      console.error("Error fetching attendance data:", err);
      setError("Failed to load attendance data");
      toast.error("Failed to load attendance data");
    } finally {
      setLoading(false);
    }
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
      case "leave":
        return (
          <Badge variant="outline" className="bg-gray-100 text-gray-800">
            <Clock className="h-3 w-3 mr-1" />
            Leave
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const exportToCSV = () => {
    const recordsToExport = searchTerm ? filteredRecords : analyticsData?.recent_attendance;
    if (!recordsToExport || recordsToExport.length === 0) return;

    const headers = ["Name", "Username", "Date", "Status", "Type", "Remarks"];
    const csvData = recordsToExport.map(record => [
      `${record.user_details.first_name} ${record.user_details.last_name}`,
      record.user_details.username,
      record.date,
      record.status,
      record.type,
      record.remarks || ""
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.map(field => `"${field}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-report-${filters.date_from}-to-${filters.date_to}${searchTerm ? '-filtered' : ''}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast.success("Report exported successfully");
  };

  // Prepare chart data with current filters - with proper error handling
  const statusDistributionData = analyticsData ? [
    {
      name: 'Present',
      value: analyticsData.analytics.present_count,
      color: COLORS.present
    },
    {
      name: 'Absent',
      value: analyticsData.analytics.absent_count,
      color: COLORS.absent
    },
    {
      name: 'Half Day',
      value: analyticsData.analytics.half_day_count,
      color: COLORS.half_day
    },
    {
      name: 'Leave',
      value: analyticsData.analytics.leave_count,
      color: COLORS.leave
    },
  ] : [];

  // Prepare filtered monthly trends - with proper error handling
  const monthlyTrendData = (trendAnalytics?.monthly_trends || [])
    .filter(trend => {
      // Filter based on selected year if specified
      if (filters.year && filters.year !== "all") {
        return trend.year === parseInt(filters.year);
      }
      return true;
    })
    .map(trend => ({
      name: MONTH_NAMES[trend.month - 1],
      percentage: trend.percentage,
      present: trend.present_days,
      total: trend.total_days,
      month: trend.month,
      year: trend.year
    }));

  // Prepare user type comparison data based on filters - with proper error handling
  const userTypeComparisonData = [
    {
      name: 'Students',
      percentage: trendAnalytics?.user_type_analytics?.students?.percentage || 0,
      present: trendAnalytics?.user_type_analytics?.students?.present || 0,
      total: trendAnalytics?.user_type_analytics?.students?.total || 0,
      fill: COLORS.students
    },
    {
      name: 'Teachers',
      percentage: trendAnalytics?.user_type_analytics?.teachers?.percentage || 0,
      present: trendAnalytics?.user_type_analytics?.teachers?.present || 0,
      total: trendAnalytics?.user_type_analytics?.teachers?.total || 0,
      fill: COLORS.teachers
    }
  ];

  // Calculate daily trends for the selected date range - with proper error handling
  const calculateDailyTrends = () => {
    if (!analyticsData?.recent_attendance) return [];

    const dailyData: { [key: string]: { present: number; total: number; percentage: number } } = {};

    analyticsData.recent_attendance.forEach(record => {
      if (!dailyData[record.date]) {
        dailyData[record.date] = { present: 0, total: 0, percentage: 0 };
      }

      dailyData[record.date].total++;
      if (record.status === 'present') {
        dailyData[record.date].present++;
      }
    });

    // Convert to array and calculate percentages
    return Object.entries(dailyData)
      .map(([date, data]) => ({
        date,
        present: data.present,
        total: data.total,
        percentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-30); // Last 30 days
  };

  const dailyTrendsData = calculateDailyTrends();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  // Get the records to display (filtered or all)
  const displayRecords = searchTerm ? filteredRecords : (analyticsData?.recent_attendance || []);

  if (loading && !analyticsData) {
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
              Attendance Reports & Analytics
            </h1>
            <p className="text-gray-600 mt-1">
              Comprehensive attendance analysis and reporting
              {filters.class_id !== "all" && ` • Class: ${classes.find(c => c.id.toString() === filters.class_id)?.name}`}
              {filters.section_id !== "all" && ` • Section: ${sections.find(s => s.id.toString() === filters.section_id)?.name}`}
              {filters.user_type !== "all" && ` • Type: ${filters.user_type}`}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchAttendanceData} variant="outline" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Refresh
            </Button>
            <Button
              onClick={exportToCSV}
              variant="outline"
              className="flex items-center gap-2"
              disabled={!analyticsData || displayRecords.length === 0}
            >
              <Download className="h-4 w-4" />
              Export CSV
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
              Report Filters
            </CardTitle>
            <CardDescription>
              Filter attendance data by date range, user type, class, and section
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2">
                <Label htmlFor="date-from">From Date</Label>
                <input
                  id="date-from"
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => handleFilterChange("date_from", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="lg:col-span-2">
                <Label htmlFor="date-to">To Date</Label>
                <input
                  id="date-to"
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => handleFilterChange("date_to", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <Label htmlFor="user-type-filter">User Type</Label>
                <Select
                  value={filters.user_type}
                  onValueChange={(value) => handleFilterChange("user_type", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                    <SelectItem value="teacher">Teachers</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="class-filter">Class</Label>
                <Select
                  value={filters.class_id}
                  onValueChange={(value) => handleFilterChange("class_id", value)}
                  disabled={filters.user_type === "teacher"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={loading ? "Loading..." : "All Classes"} />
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
                  onValueChange={(value) => handleFilterChange("section_id", value)}
                  disabled={
                    filters.class_id === "all" ||
                    filters.user_type === "teacher" ||
                    loadingSections
                  }
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        loadingSections
                          ? "Loading..."
                          : sections.length === 0
                            ? "No sections"
                            : "All Sections"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Sections</SelectItem>
                    {getAvailableSections().map((section) => (
                      <SelectItem key={section.id} value={section.id.toString()}>
                        {section.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="lg:col-span-2 flex items-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilters({
                      date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
                      date_to: new Date().toISOString().split("T")[0],
                      class_id: "all",
                      section_id: "all",
                      user_type: "all",
                      month: new Date().getMonth() + 1,
                      year: new Date().getFullYear(),
                    });
                    setSections([]);
                  }}
                  className="flex-1"
                >
                  Reset Filters
                </Button>
                <Button
                  onClick={fetchAttendanceData}
                  className="flex-1"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Apply
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analytics Overview Cards */}
        {analyticsData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Records</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analyticsData.analytics.total_records}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {filters.date_from} to {filters.date_to}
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
                      {analyticsData.analytics.present_count}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {analyticsData.analytics.total_records > 0
                        ? Math.round((analyticsData.analytics.present_count / analyticsData.analytics.total_records) * 100)
                        : 0
                      }% of total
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
                      {analyticsData.analytics.absent_count}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {analyticsData.analytics.total_records > 0
                        ? Math.round((analyticsData.analytics.absent_count / analyticsData.analytics.total_records) * 100)
                        : 0
                      }% of total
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
                      {analyticsData.analytics.attendance_percentage}%
                    </p>
                    <div className="flex items-center mt-1">
                      {analyticsData.analytics.attendance_percentage >= 80 ? (
                        <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
                      )}
                      <span
                        className={`text-xs ${analyticsData.analytics.attendance_percentage >= 80
                          ? "text-green-600"
                          : "text-red-600"
                          }`}
                      >
                        {analyticsData.analytics.attendance_percentage >= 80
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
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Trends Chart */}
          {dailyTrendsData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Daily Attendance Trends</CardTitle>
                <CardDescription>
                  Attendance percentage over the selected date range
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                      formatter={(value: number, name: string) => [
                        name === 'percentage' ? `${value}%` : value,
                        name === 'percentage' ? 'Attendance %' : 'Count'
                      ]}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="percentage"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Attendance %"
                    />
                    <Line
                      type="monotone"
                      dataKey="present"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Present Count"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Status Distribution Chart */}
          {statusDistributionData.some(item => item.value > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>
                  Distribution of attendance statuses for selected filters
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusDistributionData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [value, 'Count']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* User Type Comparison */}
          {userTypeComparisonData.some(item => item.total > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>User Type Comparison</CardTitle>
                <CardDescription>
                  Attendance comparison between students and teachers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={userTypeComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        name === 'percentage' ? `${value}%` : value,
                        name === 'percentage' ? 'Attendance %' : 'Count'
                      ]}
                    />
                    <Legend />
                    <Bar dataKey="percentage" name="Attendance %" fill="#8b5cf6" />
                    <Bar dataKey="present" name="Present Count" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Monthly Trends Chart */}
          {monthlyTrendData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Trends</CardTitle>
                <CardDescription>
                  Monthly attendance percentage overview
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => [`${value}%`, 'Attendance %']}
                    />
                    <Legend />
                    <Bar dataKey="percentage" name="Attendance %" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Summary Statistics */}
        {analyticsData && (
          <Card>
            <CardHeader>
              <CardTitle>Summary Statistics</CardTitle>
              <CardDescription>
                Detailed breakdown of attendance data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {analyticsData.analytics.present_count}
                  </div>
                  <div className="text-sm text-gray-600">Present</div>
                  <div className="text-xs text-gray-400">
                    {analyticsData.analytics.total_records > 0
                      ? Math.round((analyticsData.analytics.present_count / analyticsData.analytics.total_records) * 100)
                      : 0
                    }%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {analyticsData.analytics.absent_count}
                  </div>
                  <div className="text-sm text-gray-600">Absent</div>
                  <div className="text-xs text-gray-400">
                    {analyticsData.analytics.total_records > 0
                      ? Math.round((analyticsData.analytics.absent_count / analyticsData.analytics.total_records) * 100)
                      : 0
                    }%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-yellow-600">
                    {analyticsData.analytics.half_day_count}
                  </div>
                  <div className="text-sm text-gray-600">Half Day</div>
                  <div className="text-xs text-gray-400">
                    {analyticsData.analytics.total_records > 0
                      ? Math.round((analyticsData.analytics.half_day_count / analyticsData.analytics.total_records) * 100)
                      : 0
                    }%
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">
                    {analyticsData.analytics.leave_count}
                  </div>
                  <div className="text-sm text-gray-600">Leave</div>
                  <div className="text-xs text-gray-400">
                    {analyticsData.analytics.total_records > 0
                      ? Math.round((analyticsData.analytics.leave_count / analyticsData.analytics.total_records) * 100)
                      : 0
                    }%
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Attendance Records */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Attendance Records</CardTitle>
                <CardDescription>
                  Detailed attendance records based on current filters
                  {analyticsData && ` • Showing ${displayRecords.length} of ${analyticsData.recent_attendance.length} records`}
                  {searchTerm && ` • Filtered by: "${searchTerm}"`}
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search records..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="pl-10 pr-10"
                  />
                  {searchTerm && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearSearch}
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                    >
                      ×
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {displayRecords.length === 0 ? (
              <div className="text-center py-8">
                <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchTerm
                    ? `No attendance records found matching "${searchTerm}"`
                    : "No attendance records found for the selected criteria."
                  }
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  {searchTerm
                    ? "Try adjusting your search term or clear the search"
                    : "Try adjusting your filters or check if attendance has been marked."
                  }
                </p>
                {searchTerm && (
                  <Button
                    variant="outline"
                    onClick={clearSearch}
                    className="mt-4"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayRecords.map((record) => (
                      <TableRow key={record.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          {record.user_details.first_name}{" "}
                          {record.user_details.last_name}
                        </TableCell>
                        <TableCell>{record.user_details.username}</TableCell>
                        <TableCell>
                          <Badge variant={record.type === 'student' ? 'default' : 'secondary'}>
                            {record.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{getStatusBadge(record.status)}</TableCell>
                        <TableCell>
                          {new Date(record.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {record.remarks || "—"}
                        </TableCell>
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