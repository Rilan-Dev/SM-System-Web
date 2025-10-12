"use client";

import { useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import RoleGate from "@/components/RoleGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { financeApi, classesApi, academicsApi } from "@/lib/api";
import type { AcademicYear, Class, FeeStructure, FeeCategory } from "@/types";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const feeSchema = z.object({
  class_id: z.coerce.number().int().positive({ message: "Class is required" }),
  academic_year: z.coerce.number().int().positive({ message: "Academic year is required" }),
  fee_type: z.enum(["tuition", "admission", "exam", "transport", "library", "sports", "other"], { required_error: "Fee type is required" }),
  category: z.enum(["academic", "term", "service", "other"], { required_error: "Category is required" }),
  term: z.string().optional(),
  description: z.string().optional(),
  amount: z.coerce.number().positive({ message: "Amount must be greater than 0" }),
  due_date: z.string().min(1, { message: "Due date is required" }),
  is_mandatory: z.boolean().default(true),
});

type FeeFormData = z.infer<typeof feeSchema>;

export default function PaymentSettingsPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [fees, setFees] = useState<FeeStructure[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingFee, setEditingFee] = useState<FeeStructure | null>(null);

  const form = useForm<FeeFormData>({
    resolver: zodResolver(feeSchema) as any,
    defaultValues: {
      is_mandatory: true,
    },
  });

  useEffect(() => {
    loadClassesAndYears();
    loadFees();
  }, []);

  const loadClassesAndYears = async () => {
    try {
      setError(null);
      const [clsRes, yrsRes] = await Promise.all([
        classesApi.getAll(),
        academicsApi.getAllAcademicYears(),
      ]);
      setClasses(clsRes.data || []);
      const yearsData = Array.isArray(yrsRes.data) ? yrsRes.data : yrsRes.data?.results || [];
      setAcademicYears(yearsData);
    } catch (e: any) {
      setError("Failed to load classes or academic years");
    }
  };

  const loadFees = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await financeApi.getFees();
      const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setFees(data);
    } catch (e: any) {
      setError("Failed to load fee structures");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (values: FeeFormData) => {
    try {
      setLoading(true);
      if (editingFee) {
        // Update
        // @ts-ignore add method exists after API update
        const res = await financeApi.updateFee(editingFee.id, values);
        toast.success("Fee structure updated");
      } else {
        const res = await financeApi.createFee(values);
        toast.success("Fee structure created");
      }
      setEditingFee(null);
      form.reset({ is_mandatory: true });
      await loadFees();
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || "Failed to save fee structure");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (fee: FeeStructure) => {
    setEditingFee(fee);
    form.reset({
      class_id: fee.class_id,
      academic_year: fee.academic_year,
      fee_type: fee.fee_type as FeeFormData["fee_type"],
      category: fee.category as FeeFormData["category"],
      term: fee.term || undefined,
      description: fee.description || undefined,
      amount: fee.amount,
      due_date: fee.due_date,
      is_mandatory: fee.is_mandatory,
    });
  };

  const cancelEdit = () => {
    setEditingFee(null);
    form.reset({ is_mandatory: true });
  };

  const removeFee = async (feeId: number) => {
    try {
      // @ts-ignore add method exists after API update
      await financeApi.deleteFee(feeId);
      toast.success("Fee structure deleted");
      await loadFees();
    } catch (e: any) {
      toast.error("Failed to delete fee structure");
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);

  return (
    <RoleGate>
      <Layout>
        <div className="p-6 space-y-6">
          <h1 className="text-2xl font-bold">Payment Settings</h1>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>{editingFee ? "Edit Fee Structure" : "Create Fee Structure"}</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {/* Class */}
                    <FormField
                      control={form.control}
                      name="class_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Class</FormLabel>
                          <Select
                            onValueChange={(v) => field.onChange(Number(v))}
                            value={field.value ? String(field.value) : undefined}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select class" />
                            </SelectTrigger>
                            <SelectContent>
                              {classes.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>
                                  {c.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Academic Year */}
                    <FormField
                      control={form.control}
                      name="academic_year"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Academic Year</FormLabel>
                          <Select
                            onValueChange={(v) => field.onChange(Number(v))}
                            value={field.value ? String(field.value) : undefined}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select academic year" />
                            </SelectTrigger>
                            <SelectContent>
                              {academicYears.map((y) => (
                                <SelectItem key={y.id} value={String(y.id)}>
                                  {y.year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Fee Type */}
                    <FormField
                      control={form.control}
                      name="fee_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fee Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select fee type" />
                            </SelectTrigger>
                            <SelectContent>
                              {[
                                "tuition",
                                "admission",
                                "exam",
                                "transport",
                                "library",
                                "sports",
                                "other",
                              ].map((t) => (
                                <SelectItem key={t} value={t}>
                                  {t.charAt(0).toUpperCase() + t.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Category */}
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent>
                              {["academic", "term", "service", "other"].map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c.charAt(0).toUpperCase() + c.slice(1)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Term (optional) */}
                    <FormField
                      control={form.control}
                      name="term"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Term (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Term 1" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Description (optional) */}
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Short description" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Amount */}
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.01" placeholder="0.00" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Due Date */}
                    <FormField
                      control={form.control}
                      name="due_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Mandatory */}
                    <FormField
                      control={form.control}
                      name="is_mandatory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mandatory</FormLabel>
                          <div className="flex items-center gap-2">
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                            <span className="text-sm text-muted-foreground">Is this fee mandatory?</span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex gap-2">
                      {editingFee && (
                        <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>
                      )}
                      <Button type="submit" disabled={loading}>
                        {editingFee ? "Update" : "Create"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* List */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Fee Structures</CardTitle>
              </CardHeader>
              <CardContent>
                {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
                {!loading && fees.length === 0 && (
                  <p className="text-sm text-muted-foreground">No fee structures found.</p>
                )}
                {!loading && fees.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="text-left border-b">
                          <th className="py-2 pr-4">Class</th>
                          <th className="py-2 pr-4">Year</th>
                          <th className="py-2 pr-4">Type</th>
                          <th className="py-2 pr-4">Category</th>
                          <th className="py-2 pr-4">Amount</th>
                          <th className="py-2 pr-4">Due Date</th>
                          <th className="py-2 pr-4">Mandatory</th>
                          <th className="py-2 pr-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {fees.map((f) => (
                          <tr key={f.id} className="border-b">
                            <td className="py-2 pr-4">{classes.find((c) => c.id === f.class_id)?.name || f.class_id}</td>
                            <td className="py-2 pr-4">{academicYears.find((y) => y.id === f.academic_year)?.year || f.academic_year}</td>
                            <td className="py-2 pr-4 capitalize">{f.fee_type}</td>
                            <td className="py-2 pr-4 capitalize">{f.category}</td>
                            <td className="py-2 pr-4">{formatCurrency(f.amount)}</td>
                            <td className="py-2 pr-4">{new Date(f.due_date).toLocaleDateString()}</td>
                            <td className="py-2 pr-4">{f.is_mandatory ? "Yes" : "No"}</td>
                            <td className="py-2 pr-4 flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => startEdit(f)}>Edit</Button>
                              <Button variant="destructive" size="sm" onClick={() => removeFee(f.id)}>Delete</Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Layout>
    </RoleGate>
  );
}