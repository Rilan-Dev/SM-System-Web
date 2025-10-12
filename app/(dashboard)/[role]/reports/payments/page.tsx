"use client";

import { useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, AlertTriangle, Search, CreditCard } from "lucide-react";
import { financeApi, classesApi, reportsApi } from "@/lib/api";
import type { Payment, Class } from "@/types";
import { toast } from "sonner";

export default function PaymentReports() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [financialSummary, setFinancialSummary] = useState<any | null>(null);

  const [filters, setFilters] = useState({
    date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    date_to: new Date().toISOString().split("T")[0],
    class_id: "all",
    status: "all",
  });

  useEffect(() => { fetchClasses(); }, []);
  useEffect(() => { fetchPayments(); }, [filters]);

  const fetchClasses = async () => {
    try {
      const res = await classesApi.getAll();
      const data = Array.isArray(res.data) ? res.data : (res.data || []);
      setClasses(data);
    } catch (err) {
      console.error("Error fetching classes:", err);
      toast.error("Failed to load classes");
    }
  };

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: any = {};
      if (filters.date_from) params.date_from = filters.date_from;
      if (filters.date_to) params.date_to = filters.date_to;
      if (filters.class_id !== "all") params.class_id = filters.class_id;
      if (filters.status !== "all") params.status = filters.status;

      const [paymentsRes, statsRes] = await Promise.allSettled([
        financeApi.getPayments(params),
        reportsApi.getDashboardStats(),
      ]);

      if (paymentsRes.status === "fulfilled") {
        const data = Array.isArray(paymentsRes.value.data)
          ? paymentsRes.value.data
          : (paymentsRes.value.data?.results || []);
        setPayments(data);
      } else {
        throw paymentsRes.reason;
      }

      if (statsRes.status === "fulfilled") {
        setFinancialSummary(statsRes.value.data?.financial || null);
      }
    } catch (err) {
      console.error("Error fetching payments:", err);
      setError("Failed to load payments");
      toast.error("Failed to load payments");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredPayments = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return payments.filter(p => {
      const name = `${p.student_details?.full_name || ""}`.toLowerCase();
      const username = (p.student_details?.user_details?.username || "").toLowerCase();
      const className = (p.student_details?.class_details?.name || "").toLowerCase();
      const feeLabel = (p.fee_structure_details?.description || "").toLowerCase();
      const transaction = (p.transaction_id || "").toLowerCase();
      return (
        name.includes(term) ||
        username.includes(term) ||
        className.includes(term) ||
        feeLabel.includes(term) ||
        transaction.includes(term)
      );
    });
  }, [payments, searchTerm]);

  const exportToCSV = () => {
    const rows = filteredPayments.length ? filteredPayments : payments;
    if (!rows.length) return;
    const headers = ["Student", "Class", "Fee", "Amount Due", "Amount Paid", "Status", "Due Date", "Payment Date", "Method", "Transaction ID"];
    const csvData = rows.map(p => [
      `${p.student_details?.full_name || ""}`,
      p.student_details?.class_details?.name || "",
      p.fee_structure_details?.description || "",
      Number(p.amount_due ?? 0),
      Number(p.amount_paid ?? 0),
      p.status,
      p.due_date || "",
      p.payment_date || "",
      p.payment_method || "",
      p.transaction_id || "",
    ]);
    const csvContent = [headers.join(","), ...csvData.map(row => row.map(f => `"${f}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payment-reports-${filters.date_from}-to-${filters.date_to}${searchTerm ? '-filtered' : ''}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Report exported successfully");
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment Reports</h1>
            <p className="text-gray-600 mt-1">Payment history and records overview</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchPayments} variant="outline" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Refresh
            </Button>
            <Button onClick={exportToCSV} variant="outline" disabled={!payments.length} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Report Filters</CardTitle>
            <CardDescription>Filter by date range, class, and status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-1">
                <Label htmlFor="date-from">From Date</Label>
                <input id="date-from" type="date" value={filters.date_from} onChange={(e) => handleFilterChange("date_from", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="lg:col-span-1">
                <Label htmlFor="date-to">To Date</Label>
                <input id="date-to" type="date" value={filters.date_to} onChange={(e) => handleFilterChange("date_to", e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <Label htmlFor="class-filter">Class</Label>
                <Select value={filters.class_id} onValueChange={(value) => handleFilterChange("class_id", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {classes.map(cls => (
                      <SelectItem key={cls.id} value={cls.id.toString()}>{cls.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="status-filter">Status</Label>
                <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Input id="search" placeholder="Search by student, class, fee, transaction..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  <Search className="absolute right-2 top-2 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Total Collected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{(financialSummary?.total_collected ?? 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">This month: ₹{(financialSummary?.this_month ?? 0).toLocaleString()}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Pending Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{(financialSummary?.pending ?? 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">By class breakdown available</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{payments.length}</div>
              <div className="text-sm text-gray-600">Filtered payment records</div>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Records</CardTitle>
            <CardDescription>Detailed payment history and records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Amount Due</TableHead>
                    <TableHead>Amount Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Transaction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(filteredPayments.length ? filteredPayments : payments).map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.student_details?.full_name || "-"}</TableCell>
                      <TableCell>{p.student_details?.class_details?.name || "-"}</TableCell>
                      <TableCell>{p.fee_structure_details?.description || "-"}</TableCell>
                      <TableCell>₹{Number(p.amount_due ?? 0).toLocaleString()}</TableCell>
                      <TableCell>₹{Number(p.amount_paid ?? 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={p.status === "paid" ? "default" : p.status === "overdue" ? "destructive" : "secondary"} className="capitalize">{p.status}</Badge>
                      </TableCell>
                      <TableCell>{p.due_date ? new Date(p.due_date).toLocaleDateString() : "-"}</TableCell>
                      <TableCell>{p.payment_date ? new Date(p.payment_date).toLocaleDateString() : "-"}</TableCell>
                      <TableCell className="capitalize">{p.payment_method || "-"}</TableCell>
                      <TableCell className="truncate max-w-[160px]">{p.transaction_id || "-"}</TableCell>
                    </TableRow>
                  ))}
                  {((filteredPayments.length ? filteredPayments : payments).length === 0) && (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-gray-500">No payment records found</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}