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
import { toast } from "sonner";
import { Plus, Edit, Trash2, BookOpen } from "lucide-react";
import { academicsApi, classesApi } from "@/lib/api";
import { classSchema, type ClassData } from "@/lib/validations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Class } from "@/types";
import RoleGate from "@/components/RoleGate";
import Layout from "@/components/layout/Layout";
import ComingSoon from "@/components/widgets/comming_soon";

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);

  const form = useForm<ClassData>({
    resolver: zodResolver(classSchema),
    defaultValues: {
      name: "",
    },
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const classesResponse = await classesApi.getAll();
      console.log("Classes response:", classesResponse.data);

      const classesData = Array.isArray(classesResponse.data)
        ? classesResponse.data
        : [];

      setClasses(classesData);
      console.log("Classes loaded:", classesData.length);
    } catch (error) {
      toast.error("Failed to fetch classes");
      console.error("Error fetching classes:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ClassData) => {
    try {
      if (selectedClass) {
        await classesApi.update(selectedClass.id, data);
        toast.success("Class updated successfully");
      } else {
        await classesApi.create(data);
        toast.success("Class created successfully");
      }
      setDialogOpen(false);
      form.reset();
      setSelectedClass(null);
      fetchClasses();
    } catch (error) {
      toast.error("Failed to save class");
      console.error("Error saving class:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedClass) return;
    try {
      await classesApi.delete(selectedClass.id);
      toast.success("Class deleted successfully");
      setDeleteDialogOpen(false);
      setSelectedClass(null);
      fetchClasses();
    } catch (error) {
      toast.error("Failed to delete class");
      console.error("Error deleting class:", error);
    }
  };

  const openEditDialog = (classItem: Class) => {
    setSelectedClass(classItem);
    form.reset({
      name: classItem.name,
    });
    setDialogOpen(true);
  };

  const openDeleteDialog = (classItem: Class) => {
    setSelectedClass(classItem);
    setDeleteDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedClass(null);
    form.reset({
      name: "",
    });
    setDialogOpen(true);
  };

  return (
    <RoleGate>
      <Layout>
        {/* <ComingSoon title="Classes Management Page" /> */}

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Classes</h1>
              <p className="text-gray-600">Manage classes for your school</p>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Class
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Classes List</CardTitle>
              <CardDescription>
                All classes configured in the system with their sections
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : classes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No classes found. Create your first class.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Class Name</TableHead>
                      <TableHead>Sections</TableHead>
                      <TableHead>Created At</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {classes?.map((classItem) => (
                      <TableRow key={classItem.id}>
                        <TableCell className="font-medium">
                          {classItem.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {classItem.sections.map((section) => (
                              <span
                                key={section.id}
                                className="px-2 py-1 bg-gray-100 rounded text-sm"
                              >
                                {section.name}
                              </span>
                            ))}
                            {classItem.sections.length === 0 && (
                              <span className="text-gray-400 text-sm">
                                No sections
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(classItem.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(classItem)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openDeleteDialog(classItem)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Create/Edit Dialog */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {selectedClass ? "Edit Class" : "Add Class"}
                </DialogTitle>
                <DialogDescription>
                  {selectedClass
                    ? "Update the class details"
                    : "Add a new class to the system"}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Class Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Grade 1, Class 2A"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit">
                      {selectedClass ? "Update" : "Create"} Class
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Delete Confirmation Dialog */}
          <AlertDialog
            open={deleteDialogOpen}
            onOpenChange={setDeleteDialogOpen}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete the class "{selectedClass?.name}"
                  and all its sections. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </Layout>
    </RoleGate>
  );
}
