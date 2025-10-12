"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { reportsApi } from "@/lib/api";
import { useStore } from "@/store/useStore";
import type {
  DashboardStats,
  DashboardAnalytics,
  RecentActivity,
  AlertsResponse,
} from "@/types";
import {
  Users,
  GraduationCap,
  BookOpen,
  UserCheck,
  DollarSign,
  AlertTriangle,
  Bell,
  Activity,
  RefreshCw,
  TrendingUp,
  CreditCard,
  UserPlus,
  Calendar,
  UserX,
  ArrowUpRight,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import Layout from "@/components/layout/Layout";

export default function AdminDashboard() {
  const { user } = useStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity | null>(
    null
  );
  const [alerts, setAlerts] = useState<AlertsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [
        statsResponse,
        analyticsResponse,
        activityResponse,
        alertsResponse,
      ] = await Promise.allSettled([
        reportsApi.getDashboardStats(),
        reportsApi.getDashboardAnalytics(30),
        reportsApi.getRecentActivity(10),
        reportsApi.getAlerts(),
      ]);

      if (statsResponse.status === "fulfilled") {
        setStats(statsResponse.value.data);
      }

      if (analyticsResponse.status === "fulfilled") {
        setAnalytics(analyticsResponse.value.data);
      }

      if (activityResponse.status === "fulfilled") {
        setRecentActivity(activityResponse.value.data);
      }

      if (alertsResponse.status === "fulfilled") {
        setAlerts(alertsResponse.value.data);
      }
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    toast.success("Dashboard refreshed");
  };

  const getActivityIcon = (iconName: string) => {
    const iconMap: Record<string, any> = {
      "user-plus": UserPlus,
      calendar: Calendar,
      "dollar-sign": DollarSign,
      "user-x": UserX,
      activity: Activity,
      bell: Bell,
    };
    const IconComponent = iconMap[iconName] || Activity;
    return <IconComponent className="h-4 w-4" />;
  };

  const getAlertIcon = (iconName: string) => {
    const iconMap: Record<string, any> = {
      "alert-circle": AlertCircle,
      "dollar-sign": DollarSign,
      calendar: Calendar,
      "user-x": UserX,
      bell: Bell,
    };
    const IconComponent = iconMap[iconName] || AlertTriangle;
    return <IconComponent className="h-4 w-4" />;
  };

  const getAlertVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "info":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getActivityColor = (color: string) => {
    const colorMap: Record<string, string> = {
      green: "text-green-600 bg-green-100",
      blue: "text-blue-600 bg-blue-100",
      yellow: "text-yellow-600 bg-yellow-100",
      red: "text-red-600 bg-red-100",
      orange: "text-orange-600 bg-orange-100",
    };
    return colorMap[color] || "text-gray-600 bg-gray-100";
  };

  if (loading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {user?.first_name || "Admin"}
              </p>
            </div>
          </div>

          {/* Loading Skeleton */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 w-4 bg-gray-200 rounded animate-pulse" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 bg-gray-200 rounded animate-pulse mb-1" />
                  <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.first_name || "Admin"}
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={refreshing}
            variant="outline"
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {/* Critical Alerts Banner */}
        {alerts &&
          alerts.alerts.filter((alert) => alert.priority === "high").length >
            0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-red-800 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Critical Alerts Require Attention
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-2">
                  {alerts.alerts
                    .filter((alert) => alert.priority === "high")
                    .slice(0, 2)
                    .map((alert, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-white rounded border"
                      >
                        <div className="flex items-center gap-2">
                          {getAlertIcon(alert.icon)}
                          <span className="font-medium">{alert.title}</span>
                          <span className="text-sm text-muted-foreground">
                            - {alert.description}
                          </span>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={alert.action_url}>
                            View <ArrowUpRight className="h-3 w-3 ml-1" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

        {/* Main Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Students
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalStudents || stats?.students.total || 0}
              </div>
              <p className="text-xs text-green-600 flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3" />+
                {stats?.students.new_this_month || 0} this month
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Teachers
              </CardTitle>
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalTeachers || stats?.teachers.total || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                +{stats?.teachers.new_this_month || 0} this month
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Classes
              </CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.totalClasses || 0}
              </div>
              <p className="text-xs text-muted-foreground">Active classes</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Present Today
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {analytics?.presentToday ||
                  stats?.attendance.today.present ||
                  0}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics?.attendanceStats.percentage || 0}% attendance rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Collection
              </CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ₹{(stats?.financial.total_collected || 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Total collected to date
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Month</CardTitle>
              <CreditCard className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                ₹{(stats?.financial.this_month || 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Current month collection
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Payments
              </CardTitle>
              <AlertCircle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                ₹
                {(
                  analytics?.pendingPayments ||
                  stats?.financial.pending ||
                  0
                ).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Requires attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Student Distribution by Class */}
        {stats?.students.by_class && stats.students.by_class.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Student Distribution by Class
              </CardTitle>
              <CardDescription>
                Current enrollment across classes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.students.by_class.map((classData, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{classData.class_id__name}</p>
                      <p className="text-sm text-muted-foreground">Students</p>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {classData.count}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Activity & System Alerts */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest system activities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivity?.activities &&
              recentActivity.activities.length > 0 ? (
                recentActivity.activities.slice(0, 5).map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                  >
                    <div
                      className={`p-2 rounded-full ${getActivityColor(
                        activity.color
                      )}`}
                    >
                      {getActivityIcon(activity.icon)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No recent activity
                </p>
              )}
            </CardContent>
          </Card>

          {/* System Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  System Alerts
                </div>
                <Badge variant="outline">{alerts?.count || 0}</Badge>
              </CardTitle>
              <CardDescription>
                Important notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {alerts?.alerts && alerts.alerts.length > 0 ? (
                alerts.alerts.slice(0, 4).map((alert, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg border"
                  >
                    <div className="mt-1">{getAlertIcon(alert.icon)}</div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{alert.title}</p>
                        <Badge
                          variant={getAlertVariant(alert.priority) as any}
                          className="text-xs"
                        >
                          {alert.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {alert.description}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        asChild
                      >
                        <Link href={alert.action_url}>
                          Take Action <ArrowUpRight className="h-3 w-3 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No active alerts
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Attendance Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Attendance Overview
            </CardTitle>
            <CardDescription>Today's attendance summary</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {stats?.attendance.today.present || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Present</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-red-50 rounded-lg">
                <XCircle className="h-8 w-8 text-red-600" />
                <div>
                  <p className="text-2xl font-bold text-red-600">
                    {stats?.attendance.today.absent || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Absent</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-lg">
                <Clock className="h-8 w-8 text-yellow-600" />
                <div>
                  <p className="text-2xl font-bold text-yellow-600">
                    {stats?.attendance.today.half_day || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Half Day</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button className="h-20 flex-col gap-2" variant="outline" asChild>
                <Link href="/admin/students/register">
                  <UserPlus className="h-6 w-6" />
                  Register Student
                </Link>
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline" asChild>
                <Link href="/admin/teachers/manage">
                  <GraduationCap className="h-6 w-6" />
                  Manage Teachers
                </Link>
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline" asChild>
                <Link href="/admin/attendance">
                  <UserCheck className="h-6 w-6" />
                  Mark Attendance
                </Link>
              </Button>
              <Button className="h-20 flex-col gap-2" variant="outline" asChild>
                <Link href="/admin/students/payments-medical">
                  <DollarSign className="h-6 w-6" />
                  Record Payment
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
