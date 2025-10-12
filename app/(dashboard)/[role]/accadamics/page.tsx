"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { academicsApi } from "@/lib/api";
import { AcademicYearData, academicYearSchema } from "@/lib/validations";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { AcademicYear } from "@/types";
import RoleGate from "@/components/RoleGate";
import Layout from "@/components/layout/Layout";
import ComingSoon from "@/components/widgets/comming_soon";

export default function AcademicYearsPage() {
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<AcademicYear | null>(null);

  const form = useForm<AcademicYearData>({
    resolver: zodResolver(academicYearSchema),
    defaultValues: {
      year: "",
      is_active: false,
    },
  });

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  const fetchAcademicYears = async () => {
    try {
      setLoading(true);
      const response = await academicsApi.getAllAcademicYears();
      setAcademicYears(response.data.results);
    } catch (error) {
      toast.error("Failed to fetch academic years");
      console.error("Error fetching academic years:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: AcademicYearData) => {
    try {
      if (selectedYear) {
        await academicsApi.updateAcademicYear(selectedYear.id, data);
        toast.success("Academic year updated successfully");
      } else {
        await academicsApi.createAcademicYear(data);
        toast.success("Academic year created successfully");
      }
      setDialogOpen(false);
      form.reset();
      setSelectedYear(null);
      fetchAcademicYears();
    } catch (error) {
      toast.error("Failed to save academic year");
      console.error("Error saving academic year:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedYear) return;
    try {
      await academicsApi.deleteAcademicYear(selectedYear.id);
      toast.success("Academic year deleted successfully");
      setDeleteDialogOpen(false);
      setSelectedYear(null);
      fetchAcademicYears();
    } catch (error) {
      toast.error("Failed to delete academic year");
      console.error("Error deleting academic year:", error);
    }
  };

  const openEditDialog = (year: AcademicYear) => {
    setSelectedYear(year);
    form.reset({
      year: year.year,
      is_active: year.is_active,
    });
    setDialogOpen(true);
  };

  const openDeleteDialog = (year: AcademicYear) => {
    setSelectedYear(year);
    setDeleteDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedYear(null);
    form.reset({
      year: "",
      is_active: false,
    });
    setDialogOpen(true);
  };

  return (
    <RoleGate>
      <Layout>
        <ComingSoon title="Academic Years Management" />
      </Layout>
    </RoleGate>
  );
}

//  <div className="p-6 space-y-6">
//    <div className="flex items-center justify-between">
//      <div>
//        <h1 className="text-3xl font-bold">Academic Years</h1>
//        <p className="text-gray-600">Manage academic years for your school</p>
//      </div>
//      <Button onClick={openCreateDialog}>
//        <Plus className="h-4 w-4 mr-2" />
//        Add Academic Year
//      </Button>
//    </div>

//    <Card>
//      <CardHeader>
//        <CardTitle>Academic Years List</CardTitle>
//        <CardDescription>
//          All academic years configured in the system
//        </CardDescription>
//      </CardHeader>
//      <CardContent>
//        {loading ? (
//          <div className="text-center py-8">Loading...</div>
//        ) : academicYears.length === 0 ? (
//          <div className="text-center py-8 text-gray-500">
//            No academic years found. Create your first academic year.
//          </div>
//        ) : (
//          <Table>
//            <TableHeader>
//              <TableRow>
//                <TableHead>Academic Year</TableHead>
//                <TableHead>Status</TableHead>
//                <TableHead>Created At</TableHead>
//                <TableHead className="text-right">Actions</TableHead>
//              </TableRow>
//            </TableHeader>
//            <TableBody>
//              {academicYears.map((year) => (
//                <TableRow key={year.id}>
//                  <TableCell className="font-medium">{year.year}</TableCell>
//                  <TableCell>
//                    <Badge
//                      variant={year.is_active ? "default" : "secondary"}
//                      className={
//                        year.is_active ? "bg-green-100 text-green-800" : ""
//                      }
//                    >
//                      {year.is_active ? "Active" : "Inactive"}
//                    </Badge>
//                  </TableCell>
//                  <TableCell>
//                    {new Date(year.created_at).toLocaleDateString()}
//                  </TableCell>
//                  <TableCell className="text-right">
//                    <div className="flex justify-end space-x-2">
//                      <Button
//                        variant="outline"
//                        size="sm"
//                        onClick={() => openEditDialog(year)}
//                      >
//                        <Edit className="h-4 w-4" />
//                      </Button>
//                      <Button
//                        variant="outline"
//                        size="sm"
//                        onClick={() => openDeleteDialog(year)}
//                      >
//                        <Trash2 className="h-4 w-4" />
//                      </Button>
//                    </div>
//                  </TableCell>
//                </TableRow>
//              ))}
//            </TableBody>
//          </Table>
//        )}
//      </CardContent>
//    </Card>

//    {/* Create/Edit Dialog */}
//    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
//      <DialogContent>
//        <DialogHeader>
//          <DialogTitle>
//            {selectedYear ? "Edit Academic Year" : "Add Academic Year"}
//          </DialogTitle>
//          <DialogDescription>
//            {selectedYear
//              ? "Update the academic year details"
//              : "Add a new academic year to the system"}
//          </DialogDescription>
//        </DialogHeader>
//        <Form {...form}>
//          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
//            <FormField
//              control={form.control}
//              name="year"
//              render={({ field }) => (
//                <FormItem>
//                  <FormLabel>Academic Year</FormLabel>
//                  <FormControl>
//                    <Input placeholder="e.g., 2024-2025" {...field} />
//                  </FormControl>
//                  <FormMessage />
//                </FormItem>
//              )}
//            />
//            <FormField
//              control={form.control}
//              name="is_active"
//              render={({ field }) => (
//                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
//                  <div className="space-y-0.5">
//                    <FormLabel className="text-base">
//                      Active Academic Year
//                    </FormLabel>
//                    <FormDescription>
//                      Set this as the current active academic year
//                    </FormDescription>
//                  </div>
//                  <FormControl>
//                    <Switch
//                      checked={field.value}
//                      onCheckedChange={field.onChange}
//                    />
//                  </FormControl>
//                </FormItem>
//              )}
//            />
//            <DialogFooter>
//              <Button type="submit">
//                {selectedYear ? "Update" : "Create"} Academic Year
//              </Button>
//            </DialogFooter>
//          </form>
//        </Form>
//      </DialogContent>
//    </Dialog>

//    {/* Delete Confirmation Dialog */}
//    <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
//      <AlertDialogContent>
//        <AlertDialogHeader>
//          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
//          <AlertDialogDescription>
//            This will permanently delete the academic year "{selectedYear?.year}
//            ". This action cannot be undone.
//          </AlertDialogDescription>
//        </AlertDialogHeader>
//        <AlertDialogFooter>
//          <AlertDialogCancel>Cancel</AlertDialogCancel>
//          <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
//        </AlertDialogFooter>
//      </AlertDialogContent>
//    </AlertDialog>
//  </div>;
