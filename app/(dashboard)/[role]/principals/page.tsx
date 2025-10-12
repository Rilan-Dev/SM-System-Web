"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertTriangle,
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
  User,
  Phone,
  Mail,
  Calendar,
  UserCheck,
  UserX,
} from "lucide-react";
import { principalApi } from "@/lib/api";
import type {
  Principal,
  PrincipalCreateData,
  PrincipalUpdateData,
} from "@/types";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Layout from "@/components/layout/Layout";

const principalSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  phone_number: z
    .string()
    .min(10, "Phone number must be at least 10 characters"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
});

const updatePrincipalSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  phone_number: z
    .string()
    .min(10, "Phone number must be at least 10 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  user_details: z.object({
    first_name: z.string().min(1, "First name is required"),
    last_name: z.string().min(1, "Last name is required"),
    is_active: z.boolean(),
  }),
});

type PrincipalFormData = z.infer<typeof principalSchema>;
type UpdatePrincipalFormData = z.infer<typeof updatePrincipalSchema>;

export default function ManagePrincipals() {
  const [principals, setPrincipals] = useState<Principal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedPrincipal, setSelectedPrincipal] = useState<Principal | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    formState: { errors: createErrors },
    reset: resetCreate,
  } = useForm<PrincipalFormData>({
    resolver: zodResolver(principalSchema),
  });

  const {
    register: registerUpdate,
    handleSubmit: handleSubmitUpdate,
    formState: { errors: updateErrors },
    reset: resetUpdate,
    setValue: setUpdateValue,
  } = useForm<UpdatePrincipalFormData>({
    resolver: zodResolver(updatePrincipalSchema),
  });

  useEffect(() => {
    fetchPrincipals();
  }, []);

  const fetchPrincipals = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await principalApi.getAll();
      setPrincipals(response.data.results || []);
    } catch (err) {
      console.error("Error fetching principals:", err);
      setError("Failed to load principals");
      toast.error("Failed to load principals");
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePrincipal = async (data: PrincipalFormData) => {
    try {
      setIsSubmitting(true);
      const createData: PrincipalCreateData = {
        full_name: data.full_name,
        phone_number: data.phone_number,
        username: data.username,
        password: data.password || "principal123",
        email: data.email || undefined,
      };

      await principalApi.create(createData);
      toast.success("Principal created successfully");
      setIsCreateDialogOpen(false);
      resetCreate();
      fetchPrincipals();
    } catch (err: any) {
      console.error("Error creating principal:", err);
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to create principal";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePrincipal = async (data: UpdatePrincipalFormData) => {
    if (!selectedPrincipal) return;

    try {
      setIsSubmitting(true);
      const updateData: PrincipalUpdateData = {
        full_name: data.full_name,
        phone_number: data.phone_number,
        email: data.email || undefined,
        user_details: data.user_details,
      };

      await principalApi.partialUpdate(selectedPrincipal.id, updateData);
      toast.success("Principal updated successfully");
      setIsEditDialogOpen(false);
      setSelectedPrincipal(null);
      resetUpdate();
      fetchPrincipals();
    } catch (err: any) {
      console.error("Error updating principal:", err);
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to update principal";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePrincipal = async (principal: Principal) => {
    if (!confirm(`Are you sure you want to delete ${principal.full_name}?`))
      return;

    try {
      await principalApi.delete(principal.id);
      toast.success("Principal deleted successfully");
      fetchPrincipals();
    } catch (err: any) {
      console.error("Error deleting principal:", err);
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Failed to delete principal";
      toast.error(errorMessage);
    }
  };

  const handleEditClick = (principal: Principal) => {
    setSelectedPrincipal(principal);
    setUpdateValue("full_name", principal.full_name);
    setUpdateValue("phone_number", principal.phone_number);
    setUpdateValue("email", principal.user_details?.email || "");
    setUpdateValue(
      "user_details.first_name",
      principal.user_details?.first_name || ""
    );
    setUpdateValue(
      "user_details.last_name",
      principal.user_details?.last_name || ""
    );
    setUpdateValue(
      "user_details.is_active",
      principal.user_details?.is_active ?? true
    );
    setIsEditDialogOpen(true);
  };

  const handleViewClick = (principal: Principal) => {
    setSelectedPrincipal(principal);
    setIsViewDialogOpen(true);
  };

  const filteredPrincipals = principals.filter(
    (principal) =>
      principal.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      principal.user_details?.username
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      principal.phone_number.includes(searchTerm)
  );

  if (loading) {
    return (
      <Layout>
        <div className="p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-10 bg-gray-200 rounded w-1/3"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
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
              Manage Principals
            </h1>
            <p className="text-gray-600 mt-1">
              Add, edit, and manage school principals
            </p>
          </div>
          <Dialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
          >
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Principal
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Add New Principal</DialogTitle>
                <DialogDescription>
                  Create a new principal account with login credentials.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleSubmitCreate(handleCreatePrincipal)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="create-full-name">Full Name</Label>
                  <Input
                    id="create-full-name"
                    placeholder="Enter full name"
                    {...registerCreate("full_name")}
                    className={createErrors.full_name ? "border-red-500" : ""}
                  />
                  {createErrors.full_name && (
                    <p className="text-sm text-red-500">
                      {createErrors.full_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="create-phone">Phone Number</Label>
                  <Input
                    id="create-phone"
                    placeholder="Enter phone number"
                    {...registerCreate("phone_number")}
                    className={
                      createErrors.phone_number ? "border-red-500" : ""
                    }
                  />
                  {createErrors.phone_number && (
                    <p className="text-sm text-red-500">
                      {createErrors.phone_number.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="create-username">Username</Label>
                  <Input
                    id="create-username"
                    placeholder="Enter username"
                    {...registerCreate("username")}
                    className={createErrors.username ? "border-red-500" : ""}
                  />
                  {createErrors.username && (
                    <p className="text-sm text-red-500">
                      {createErrors.username.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="create-password">Password</Label>
                  <Input
                    id="create-password"
                    type="password"
                    placeholder="Enter password (optional, default: principal123)"
                    {...registerCreate("password")}
                    className={createErrors.password ? "border-red-500" : ""}
                  />
                  {createErrors.password && (
                    <p className="text-sm text-red-500">
                      {createErrors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="create-email">Email (Optional)</Label>
                  <Input
                    id="create-email"
                    type="email"
                    placeholder="Enter email address"
                    {...registerCreate("email")}
                    className={createErrors.email ? "border-red-500" : ""}
                  />
                  {createErrors.email && (
                    <p className="text-sm text-red-500">
                      {createErrors.email.message}
                    </p>
                  )}
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating..." : "Create Principal"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Search Principals</CardTitle>
            <CardDescription>
              Find principals by name, username, or phone number
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search principals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" onClick={fetchPrincipals}>
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Principals Table */}
        <Card>
          <CardHeader>
            <CardTitle>Principals ({filteredPrincipals.length})</CardTitle>
            <CardDescription>List of all registered principals</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredPrincipals.length === 0 ? (
              <div className="text-center py-8">
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No principals found</p>
                {searchTerm && (
                  <p className="text-sm text-gray-400 mt-1">
                    Try adjusting your search criteria
                  </p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPrincipals.map((principal) => (
                      <TableRow key={principal.id}>
                        <TableCell className="font-medium">
                          {principal.full_name}
                        </TableCell>
                        <TableCell>
                          {principal.user_details?.username || "N/A"}
                        </TableCell>
                        <TableCell>{principal.phone_number}</TableCell>
                        <TableCell>
                          {principal.user_details?.email || "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              principal.user_details?.is_active
                                ? "default"
                                : "secondary"
                            }
                          >
                            {principal.user_details?.is_active ? (
                              <>
                                <UserCheck className="h-3 w-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <UserX className="h-3 w-3 mr-1" />
                                Inactive
                              </>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(principal.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem
                                onClick={() => handleViewClick(principal)}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEditClick(principal)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeletePrincipal(principal)}
                                className="text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Principal Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Principal</DialogTitle>
              <DialogDescription>
                Update principal information and account details.
              </DialogDescription>
            </DialogHeader>
            {selectedPrincipal && (
              <form
                onSubmit={handleSubmitUpdate(handleUpdatePrincipal)}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="update-full-name">Full Name</Label>
                  <Input
                    id="update-full-name"
                    placeholder="Enter full name"
                    {...registerUpdate("full_name")}
                    className={updateErrors.full_name ? "border-red-500" : ""}
                  />
                  {updateErrors.full_name && (
                    <p className="text-sm text-red-500">
                      {updateErrors.full_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="update-phone">Phone Number</Label>
                  <Input
                    id="update-phone"
                    placeholder="Enter phone number"
                    {...registerUpdate("phone_number")}
                    className={
                      updateErrors.phone_number ? "border-red-500" : ""
                    }
                  />
                  {updateErrors.phone_number && (
                    <p className="text-sm text-red-500">
                      {updateErrors.phone_number.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="update-email">Email</Label>
                  <Input
                    id="update-email"
                    type="email"
                    placeholder="Enter email address"
                    {...registerUpdate("email")}
                    className={updateErrors.email ? "border-red-500" : ""}
                  />
                  {updateErrors.email && (
                    <p className="text-sm text-red-500">
                      {updateErrors.email.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="update-first-name">First Name</Label>
                    <Input
                      id="update-first-name"
                      placeholder="Enter first name"
                      {...registerUpdate("user_details.first_name")}
                      className={
                        updateErrors.user_details?.first_name
                          ? "border-red-500"
                          : ""
                      }
                    />
                    {updateErrors.user_details?.first_name && (
                      <p className="text-sm text-red-500">
                        {updateErrors.user_details.first_name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="update-last-name">Last Name</Label>
                    <Input
                      id="update-last-name"
                      placeholder="Enter last name"
                      {...registerUpdate("user_details.last_name")}
                      className={
                        updateErrors.user_details?.last_name
                          ? "border-red-500"
                          : ""
                      }
                    />
                    {updateErrors.user_details?.last_name && (
                      <p className="text-sm text-red-500">
                        {updateErrors.user_details.last_name.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="update-is-active"
                    {...registerUpdate("user_details.is_active")}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="update-is-active">Account is active</Label>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Updating..." : "Update Principal"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>

        {/* View Principal Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Principal Details</DialogTitle>
              <DialogDescription>
                View detailed information about the principal.
              </DialogDescription>
            </DialogHeader>
            {selectedPrincipal && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Full Name
                    </Label>
                    <p className="text-sm font-medium">
                      {selectedPrincipal.full_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Username
                    </Label>
                    <p className="text-sm font-medium">
                      {selectedPrincipal.user_details?.username || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Phone Number
                    </Label>
                    <p className="text-sm font-medium flex items-center">
                      <Phone className="h-4 w-4 mr-1" />
                      {selectedPrincipal.phone_number}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Email
                    </Label>
                    <p className="text-sm font-medium flex items-center">
                      <Mail className="h-4 w-4 mr-1" />
                      {selectedPrincipal.user_details?.email || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Status
                    </Label>
                    <Badge
                      variant={
                        selectedPrincipal.user_details?.is_active
                          ? "default"
                          : "secondary"
                      }
                    >
                      {selectedPrincipal.user_details?.is_active ? (
                        <>
                          <UserCheck className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : (
                        <>
                          <UserX className="h-3 w-3 mr-1" />
                          Inactive
                        </>
                      )}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-500">
                      Created
                    </Label>
                    <p className="text-sm font-medium flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(
                        selectedPrincipal.created_at
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button onClick={() => setIsViewDialogOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
