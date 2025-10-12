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
  Users,
  GraduationCap,
  ClipboardList,
  TrendingUp,
  AlertTriangle,
  Calendar,
  BookOpen,
  Activity,
  Bell,
  BarChart3,
  RefreshCw,
  CheckCircle,
  XCircle,
  ArrowUpRight,
} from "lucide-react";
import {
  studentsApi,
  teachersApi,
  attendanceApi,
  financeApi,
  classesApi,
} from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import Link from "next/link";
import Layout from "@/components/layout/Layout";

interface DashboardData {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  presentToday: number;
  absentToday: number;
  attendancePercentage: number;
  totalRevenue: number;
  pendingPayments: number;
  recentActivities: Array<{
    id: number;
    type: string;
    message: string;
    timestamp: string;
    priority: "low" | "medium" | "high";
  }>;
  alerts: Array<{
    id: number;
    type: string;
    message: string;
    priority: "low" | "medium" | "high" | "info";
    action_url?: string;
  }>;
  classDistribution: Array<{
    class_name: string;
    student_count: number;
  }>;
}

export default function PrincipalDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    presentToday: 0,
    absentToday: 0,
    attendancePercentage: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    recentActivities: [],
    alerts: [],
    classDistribution: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all required data in parallel
      const [
        studentsResponse,
        teachersResponse,
        classesResponse,
        attendanceResponse,
        paymentsResponse,
      ] = await Promise.allSettled([
        studentsApi.getAll({ page_size: 1 }),
        teachersApi.getAll({ page_size: 1 }),
        classesApi.getAll(),
        attendanceApi.getAttendanceSummary({
          date: new Date().toISOString().split("T")[0],
        }),
        financeApi.getPayments({ page_size: 1 }),
      ]);

      // Process students data
      const totalStudents =
        studentsResponse.status === "fulfilled"
          ? studentsResponse.value.data.count || 0
          : 0;

      // Process teachers data
      const totalTeachers =
        teachersResponse.status === "fulfilled"
          ? teachersResponse.value.data.count || 0
          : 0;

      // Process classes data
      const totalClasses =
        classesResponse.status === "fulfilled"
          ? classesResponse.value.data.count || 0
          : 0;

      // Process attendance data
      let presentToday = 0;
      let absentToday = 0;
      let attendancePercentage = 0;

      if (attendanceResponse.status === "fulfilled") {
        const attendanceData = attendanceResponse.value.data.results || [];
        presentToday = attendanceData.filter(
          (record: any) => record.status === "present"
        ).length;
        absentToday = attendanceData.filter(
          (record: any) => record.status === "absent"
        ).length;
        const totalMarked = presentToday + absentToday;
        attendancePercentage =
          totalMarked > 0 ? Math.round((presentToday / totalMarked) * 100) : 0;
      }

      // Process payments data
      const totalPayments =
        paymentsResponse.status === "fulfilled"
          ? paymentsResponse.value.data.count || 0
          : 0;

      // Get class distribution from students API
      let classDistribution: Array<{
        class_name: string;
        student_count: number;
      }> = [];
      try {
        const studentsWithClassResponse = await studentsApi.getAll({
          page_size: 100,
        });
        const students = studentsWithClassResponse.data.results || [];
        const classMap = new Map<string, number>();

        students.forEach((student: any) => {
          const className = student.class_details?.name || "Unknown";
          classMap.set(className, (classMap.get(className) || 0) + 1);
        });

        classDistribution = Array.from(classMap.entries()).map(
          ([class_name, student_count]) => ({
            class_name,
            student_count,
          })
        );
      } catch (err) {
        console.error("Error fetching class distribution:", err);
      }

      // Generate recent activities based on real data
      const recentActivities = [
        {
          id: 1,
          type: "attendance",
          message: `Daily attendance marked - ${presentToday} students present`,
          timestamp: "2 hours ago",
          priority: "low" as const,
        },
        {
          id: 2,
          type: "students",
          message: `Total ${totalStudents} students enrolled`,
          timestamp: "3 hours ago",
          priority: "medium" as const,
        },
        {
          id: 3,
          type: "teachers",
          message: `${totalTeachers} teachers active in system`,
          timestamp: "4 hours ago",
          priority: "low" as const,
        },
      ];

      // Generate alerts based on real data
      const alerts = [];

      if (attendancePercentage < 80) {
        alerts.push({
          id: 1,
          type: "attendance",
          message: `Low attendance alert: ${attendancePercentage}% attendance today`,
          priority: "high" as const,
          action_url: "/principal/attendance",
        });
      }

      if (totalPayments > 0) {
        alerts.push({
          id: 2,
          type: "payment",
          message: `${totalPayments} payment records in system`,
          priority: "info" as const,
          action_url: "/principal/finance",
        });
      }

      setDashboardData({
        totalStudents,
        totalTeachers,
        totalClasses,
        presentToday,
        absentToday,
        attendancePercentage,
        totalRevenue: 0, // This would come from finance API
        pendingPayments: 0, // This would come from finance API
        recentActivities,
        alerts,
        classDistribution,
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data");
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
    toast.success("Dashboard refreshed");
  };

  const statCards = [
    {
      title: "Total Students",
      value: dashboardData.totalStudents.toLocaleString(),
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      href: "/principal/students",
    },
    {
      title: "Total Teachers",
      value: dashboardData.totalTeachers.toLocaleString(),
      icon: GraduationCap,
      color: "text-green-600",
      bgColor: "bg-green-50",
      href: "/principal/teachers",
    },
    {
      title: "Total Classes",
      value: dashboardData.totalClasses.toLocaleString(),
      icon: BookOpen,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
      href: "/principal/classes",
    },
    {
      title: "Today's Attendance",
      value: `${dashboardData.attendancePercentage}%`,
      icon: ClipboardList,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
      href: "/principal/attendance",
    },
  ];

  const quickActions = [
    {
      title: "View Reports",
      description: "Generate and view detailed reports",
      icon: BarChart3,
      href: "/principal/reports",
      color: "bg-blue-500 hover:bg-blue-600",
    },
    {
      title: "Attendance Overview",
      description: "Monitor school-wide attendance",
      icon: ClipboardList,
      href: "/principal/attendance",
      color: "bg-green-500 hover:bg-green-600",
    },
    {
      title: "Student Management",
      description: "View and manage students",
      icon: Users,
      href: "/principal/students",
      color: "bg-purple-500 hover:bg-purple-600",
    },
    {
      title: "Teacher Management",
      description: "View and manage teachers",
      icon: GraduationCap,
      href: "/principal/teachers",
      color: "bg-orange-500 hover:bg-orange-600",
    },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-200 rounded-lg"></div>
              <div className="h-96 bg-gray-200 rounded-lg"></div>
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
              Principal Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Welcome back! Here's what's happening at your school today.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Today: {new Date().toLocaleDateString()}
            </Button>
            <Button onClick={handleRefresh} size="sm" disabled={refreshing}>
              <RefreshCw
                className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
              />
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

        {/* Critical Alerts */}
        {dashboardData.alerts.length > 0 && (
          <div className="space-y-3">
            {dashboardData.alerts
              .filter((alert) => alert.priority === "high")
              .map((alert) => (
                <Alert key={alert.id} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="flex items-center justify-between">
                    <span>{alert.message}</span>
                    {alert.action_url && (
                      <Button variant="outline" size="sm" asChild>
                        <Link href={alert.action_url}>
                          View <ArrowUpRight className="h-3 w-3 ml-1" />
                        </Link>
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              ))}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card, index) => (
            <Link key={index} href={card.href}>
              <Card className="relative overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        {card.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">
                        {card.value}
                      </p>
                    </div>
                    <div className={cn("p-3 rounded-full", card.bgColor)}>
                      <card.icon className={cn("h-6 w-6", card.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BookOpen className="h-5 w-5 mr-2" />
              Quick Actions
            </CardTitle>
            <CardDescription>
              Frequently used administrative functions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Link key={index} href={action.href}>
                  <Button
                    variant="outline"
                    className="h-auto p-4 flex flex-col items-center space-y-2 hover:shadow-md transition-shadow bg-transparent w-full"
                  >
                    <div
                      className={cn(
                        "p-2 rounded-full text-white",
                        action.color
                      )}
                    >
                      <action.icon className="h-5 w-5" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-sm">{action.title}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {action.description}
                      </p>
                    </div>
                  </Button>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Class Distribution */}
        {dashboardData.classDistribution.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Student Distribution by Class
              </CardTitle>
              <CardDescription>
                Current enrollment across classes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {dashboardData.classDistribution.map((classData, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{classData.class_name}</p>
                      <p className="text-sm text-muted-foreground">Students</p>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {classData.student_count}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activities and System Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Recent Activities
              </CardTitle>
              <CardDescription>
                Latest activities across the school
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50"
                  >
                    <div
                      className={cn(
                        "p-1 rounded-full",
                        activity.priority === "high"
                          ? "bg-red-100 text-red-600"
                          : activity.priority === "medium"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-green-100 text-green-600"
                      )}
                    >
                      <Bell className="h-3 w-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {activity.timestamp}
                      </p>
                    </div>
                    <Badge
                      variant={
                        activity.priority === "high"
                          ? "destructive"
                          : activity.priority === "medium"
                          ? "default"
                          : "secondary"
                      }
                      className="text-xs"
                    >
                      {activity.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                System Alerts
              </CardTitle>
              <CardDescription>
                Important notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dashboardData.alerts.length > 0 ? (
                  dashboardData.alerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-start space-x-3 p-3 rounded-lg border"
                    >
                      <div
                        className={cn(
                          "p-1 rounded-full",
                          alert.priority === "high"
                            ? "bg-red-100 text-red-600"
                            : alert.priority === "medium"
                            ? "bg-yellow-100 text-yellow-600"
                            : "bg-blue-100 text-blue-600"
                        )}
                      >
                        <AlertTriangle className="h-3 w-3" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {alert.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1 capitalize">
                          {alert.type} Alert
                        </p>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge
                          variant={
                            alert.priority === "high"
                              ? "destructive"
                              : alert.priority === "medium"
                              ? "default"
                              : alert.priority === "info"
                              ? "secondary"
                              : "outline"
                          }
                          className="text-xs"
                        >
                          {alert.priority}
                        </Badge>
                        {alert.action_url && (
                          <Button variant="outline" size="sm" asChild>
                            <Link href={alert.action_url}>
                              View <ArrowUpRight className="h-3 w-3 ml-1" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No active alerts
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Today's Attendance Overview
            </CardTitle>
            <CardDescription>
              Current attendance status across all classes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 mr-2" />
                  {dashboardData.presentToday}
                </div>
                <div className="text-sm text-green-700 mt-1">
                  Students Present
                </div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600 flex items-center justify-center">
                  <XCircle className="h-6 w-6 mr-2" />
                  {dashboardData.absentToday}
                </div>
                <div className="text-sm text-red-700 mt-1">Students Absent</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 mr-2" />
                  {dashboardData.attendancePercentage}%
                </div>
                <div className="text-sm text-blue-700 mt-1">
                  Overall Attendance
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
