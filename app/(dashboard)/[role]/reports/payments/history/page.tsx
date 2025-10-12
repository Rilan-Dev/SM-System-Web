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
import { Loader2, Download, AlertTriangle, Search, Receipt } from "lucide-react";
import { financeApi, classesApi, reportsApi } from "@/lib/api";
import type { Payment, PaymentHistory, Class } from "@/types";
import { toast } from "sonner";

type HistoryRow = {
  history: PaymentHistory;
  student_name: string;
  username?: string;
  class_name?: string;
  fee_description?: string;
  status: string;
};

export default function PaymentHistoryPage() {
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
      setError("Failed to load payment history");
      toast.error("Failed to load payment history");
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const historyRows: HistoryRow[] = useMemo(() => {
    const rows: HistoryRow[] = [];
    for (const p of payments) {
      for (const h of p.history || []) {
        rows.push({
          history: h,
          student_name: p.student_details?.full_name || "",
          username: p.student_details?.user_details?.username,
          class_name: p.student_details?.class_details?.name,
          fee_description: p.fee_structure_details?.description,
          status: p.status,
        });
      }
    }
    return rows;
  }, [payments]);

  const filteredHistory = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return historyRows.filter(r => {
      const student = (r.student_name || "").toLowerCase();
      const username = (r.username || "").toLowerCase();
      const className = (r.class_name || "").toLowerCase();
      const feeLabel = (r.fee_description || "").toLowerCase();
      const receipt = (r.history.receipt_number || "").toLowerCase();
      const method = (r.history.payment_method || "").toLowerCase();
      return (
        student.includes(term) ||
        username.includes(term) ||
        className.includes(term) ||
        feeLabel.includes(term) ||
        receipt.includes(term) ||
        method.includes(term)
      );
    });
  }, [historyRows, searchTerm]);

  const exportToCSV = () => {
    const rows = filteredHistory.length ? filteredHistory : historyRows;
    if (!rows.length) return;
    const headers = [
      "Student",
      "Class",
      "Fee",
      "Amount",
      "Status",
      "Payment Date",
      "Method",
      "Transaction ID",
      "Receipt Number",
      "Received By",
    ];
    const csvData = rows.map(r => [
      r.student_name,
      r.class_name || "",
      r.fee_description || "",
      Number(r.history.amount ?? 0),
      r.status,
      r.history.payment_date || "",
      r.history.payment_method || "",
      r.history.transaction_id || "",
      r.history.receipt_number || "",
      r.history.received_by_details?.name || "",
    ]);
    const csvContent = [headers.join(","), ...csvData.map(row => row.map(f => `"${f}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payment-history-${filters.date_from}-to-${filters.date_to}${searchTerm ? '-filtered' : ''}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Payment history exported successfully");
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment History</h1>
            <p className="text-gray-600 mt-1">All recorded payments with receipts</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={fetchPayments} variant="outline" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Refresh
            </Button>
            <Button onClick={exportToCSV} variant="outline" disabled={!historyRows.length} className="flex items-center gap-2">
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
            <CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" /> History Filters</CardTitle>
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
                  <Input id="search" placeholder="Search by student, class, fee, receipt, method..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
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
              <div className="text-3xl font-bold">{(financialSummary?.total_collected ?? 0).toLocaleString()}</div>
              <div className="text-sm text-gray-600">This month: {(financialSummary?.this_month ?? 0).toLocaleString()}</div>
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
              <div className="text-3xl font-bold">{historyRows.length}</div>
              <div className="text-sm text-gray-600">Filtered payment history records</div>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>All recorded payments with receipt and method details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Receipt</TableHead>
                    <TableHead>Received By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(filteredHistory.length ? filteredHistory : historyRows).map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{r.student_name || "-"}</TableCell>
                      <TableCell>{r.class_name || "-"}</TableCell>
                      <TableCell>{r.fee_description || "-"}</TableCell>
                      <TableCell>₹{Number(r.history.amount ?? 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant={r.status === "paid" ? "default" : r.status === "overdue" ? "destructive" : "secondary"} className="capitalize">{r.status}</Badge>
                      </TableCell>
                      <TableCell>{r.history.payment_date ? new Date(r.history.payment_date).toLocaleDateString() : "-"}</TableCell>
                      <TableCell className="capitalize">{r.history.payment_method || "-"}</TableCell>
                      <TableCell className="truncate max-w-[160px]">{r.history.transaction_id || "-"}</TableCell>
                      <TableCell className="truncate max-w-[200px]">{r.history.receipt_number || "-"}</TableCell>
                      <TableCell>{r.history.received_by_details?.name || "-"}</TableCell>
                    </TableRow>
                  ))}
                  {((filteredHistory.length ? filteredHistory : historyRows).length === 0) && (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-gray-500">No payment history found</TableCell>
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
