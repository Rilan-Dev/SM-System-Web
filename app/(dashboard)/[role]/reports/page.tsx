"use client";

import { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, AlertTriangle, BarChart3, ClipboardList, CreditCard } from "lucide-react";
import { reportsApi } from "@/lib/api";
import { toast } from "sonner";

export default function ReportsOverview() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [stats, setStats] = useState<any | null>(null);
  const [recent, setRecent] = useState<any[] | null>(null);
  const [alerts, setAlerts] = useState<any[] | null>(null);

  const fetchAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const [analyticsRes, statsRes, recentRes, alertsRes] = await Promise.allSettled([
        reportsApi.getDashboardAnalytics(),
        reportsApi.getDashboardStats(),
        reportsApi.getRecentActivity(10),
        reportsApi.getAlerts(),
      ]);

      if (analyticsRes.status === "fulfilled") setAnalytics(analyticsRes.value.data);
      if (statsRes.status === "fulfilled") setStats(statsRes.value.data);
      if (recentRes.status === "fulfilled") setRecent(recentRes.value.data?.activities || []);
      if (alertsRes.status === "fulfilled") setAlerts(alertsRes.value.data?.alerts || []);

      if (analyticsRes.status !== "fulfilled" && statsRes.status !== "fulfilled") {
        setError("Failed to load dashboard analytics");
      }
    } catch (err) {
      console.error("Error loading reports overview:", err);
      setError("Failed to load reports overview");
      toast.error("Failed to load reports overview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports Overview</h1>
            <p className="text-gray-600 mt-1">Summary of key metrics and recent activity</p>
          </div>
          <Button onClick={fetchAll} variant="outline" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Refresh
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.students?.total ?? 0}</div>
              <div className="text-sm text-gray-600">New this month: {stats?.students?.new_this_month ?? 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><BarChart3 className="h-5 w-5" /> Teachers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.teachers?.total ?? 0}</div>
              <div className="text-sm text-gray-600">New this month: {stats?.teachers?.new_this_month ?? 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ClipboardList className="h-5 w-5" /> Attendance Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.attendance?.today?.present ?? 0} / {stats?.attendance?.today?.absent ?? 0} / {stats?.attendance?.today?.half_day ?? 0}</div>
              <div className="text-sm text-gray-600">Present / Absent / Half Day</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Finance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{(stats?.financial?.total_collected ?? 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">Pending: ₹{(stats?.financial?.pending ?? 0).toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Timestamp</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(recent ?? []).map((a, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <Badge variant="outline">{a.type}</Badge>
                      </TableCell>
                      <TableCell>{a.title}</TableCell>
                      <TableCell className="max-w-[400px] truncate">{a.description}</TableCell>
                      <TableCell>{new Date(a.timestamp).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {(!recent || recent.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-gray-500">No recent activity</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(alerts ?? []).map((alert, idx) => (
                <div key={idx} className="flex items-center justify-between border rounded-md p-3">
                  <div>
                    <div className="font-medium">{alert.title}</div>
                    <div className="text-sm text-gray-600">{alert.description}</div>
                  </div>
                  <Badge variant="outline" className="capitalize">{alert.priority}</Badge>
                </div>
              ))}
              {(!alerts || alerts.length === 0) && (
                <div className="text-center text-gray-500">No alerts</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}