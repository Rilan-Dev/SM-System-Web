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
import { Plus, Edit, Trash2, Users } from "lucide-react";
import { classesApi, sectionsApi } from "@/lib/api";
import { sectionSchema, type SectionData } from "@/lib/validations";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Class, Section } from "@/types";
import RoleGate from "@/components/RoleGate";
import Layout from "@/components/layout/Layout";
import Pagination from "@/components/widgets/Pagination";
import PaginationWidget from "@/components/widgets/Pagination";
import ComingSoon from "@/components/widgets/comming_soon";

export default function SectionsPage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);

  const form = useForm<SectionData>({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      name: "",
      class_id: undefined,
    },
  });

  // Inside SectionsPage
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async (page: number = 1) => {
    try {
      setLoading(true);
      const [sectionsResponse, classesResponse] = await Promise.all([
        sectionsApi.getAll({ page }),
        classesApi.getAll(),
      ]);

      const classesData = Array.isArray(classesResponse.data)
        ? classesResponse.data
        : [];

      const sectionsData = Array.isArray(sectionsResponse.data.results)
        ? sectionsResponse.data.results
        : [];

      const sectionsWithClassNames = sectionsData.map((section: Section) => ({
        ...section,
        class_name: classesData.find((c: Class) => c.id === section.class_id)
          ?.name,
      }));

      setSections(sectionsWithClassNames);
      setClasses(classesData);

      // Update pagination info
      setCurrentPage(page);
      const total =
        sectionsResponse.data.count || sectionsWithClassNames.length;
      const pageSize = 20; // default page size
      setTotalPages(Math.ceil(total / pageSize));
    } catch (error) {
      toast.error("Failed to fetch data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Update useEffect
  useEffect(() => {
    fetchData(1);
  }, []);

  const onSubmit = async (data: SectionData) => {
    try {
      if (selectedSection) {
        await sectionsApi.update(selectedSection.id, data);
        toast.success("Section updated successfully");
      } else {
        await sectionsApi.create(data);
        toast.success("Section created successfully");
      }
      setDialogOpen(false);
      form.reset();
      setSelectedSection(null);
      fetchData();
    } catch (error) {
      toast.error("Failed to save section");
      console.error("Error saving section:", error);
    }
  };

  const handleDelete = async () => {
    if (!selectedSection) return;
    try {
      await sectionsApi.delete(selectedSection.id);
      toast.success("Section deleted successfully");
      setDeleteDialogOpen(false);
      setSelectedSection(null);
      fetchData();
    } catch (error) {
      toast.error("Failed to delete section");
      console.error("Error deleting section:", error);
    }
  };

  const openEditDialog = (section: Section) => {
    setSelectedSection(section);
    form.reset({
      name: section.name,
      class_id: section.class_id,
    });
    setDialogOpen(true);
  };

  const openDeleteDialog = (section: Section) => {
    setSelectedSection(section);
    setDeleteDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedSection(null);
    form.reset({
      name: "",
      class_id: undefined,
    });
    setDialogOpen(true);
  };

  return (
    <RoleGate>
      <Layout>
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Sections</h1>
              <p className="text-gray-600">Manage sections for classes</p>
            </div>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Section
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sections List</CardTitle>
              <CardDescription>
                All sections configured in the system
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : sections.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No sections found. Create your first section.
                </div>
              ) : (
                <div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Section Name</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sections.map((section) => (
                        <TableRow key={section.id}>
                          <TableCell className="font-medium">
                            {section.name}
                          </TableCell>
                          <TableCell>
                            {section.class_name || "Unknown"}
                          </TableCell>
                          <TableCell>
                            {new Date(section.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditDialog(section)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openDeleteDialog(section)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {sections.length > 0 && (
                    <PaginationWidget
                      className="pt-5"
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={(page) => fetchData(page)}
                      siblingCount={1} // optional, default 1
                    />
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Create/Edit Dialog */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {selectedSection ? "Edit Section" : "Add Section"}
                </DialogTitle>
                <DialogDescription>
                  {selectedSection
                    ? "Update the section details"
                    : "Add a new section to a class"}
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
                        <FormLabel>Section Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., A, B, Red, Blue"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="class_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Class</FormLabel>
                        <Select
                          value={field.value?.toString()}
                          onValueChange={(value) =>
                            field.onChange(parseInt(value))
                          }
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a class" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {classes.map((classItem) => (
                              <SelectItem
                                key={classItem.id}
                                value={classItem.id.toString()}
                              >
                                {classItem.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="submit">
                      {selectedSection ? "Update" : "Create"} Section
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
                  This will permanently delete the section "
                  {selectedSection?.name}
                  ". This action cannot be undone.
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
