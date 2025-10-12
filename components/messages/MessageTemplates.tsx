// components/messages/MessageTemplates.tsx
import { useState } from "react";
import { MessageTemplate } from "@/types";

import {
  Plus,
  Edit,
  Trash2,
  FileText,
  Copy,
  CheckCircle,
  XCircle,
  Search,
  Filter,
} from "lucide-react";
import { messagesApi } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Badge } from "../ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

interface MessageTemplatesProps {
  templates: MessageTemplate[];
  onRefresh: () => void;
}

export default function MessageTemplates({
  templates,
  onRefresh,
}: MessageTemplatesProps) {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<MessageTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    template_type: "general",
    subject_template: "",
    content_template: "",
    is_active: true,
  });
  const [error, setError] = useState("");

  const filteredTemplates = templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.subject_template
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesType =
      filterType === "all" || template.template_type === filterType;

    return matchesSearch && matchesType;
  });

  const handleOpenDialog = (template?: MessageTemplate) => {
    if (template) {
      setSelectedTemplate(template);
      setFormData({
        name: template.name,
        template_type: template.template_type,
        subject_template: template.subject_template,
        content_template: template.content_template,
        is_active: template.is_active,
      });
    } else {
      setSelectedTemplate(null);
      setFormData({
        name: "",
        template_type: "general",
        subject_template: "",
        content_template: "",
        is_active: true,
      });
    }
    setError("");
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedTemplate(null);
    setFormData({
      name: "",
      template_type: "general",
      subject_template: "",
      content_template: "",
      is_active: true,
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (selectedTemplate) {
        // Update existing template
        await messagesApi.updateMessageTemplate(selectedTemplate.id, formData);
      } else {
        // Create new template
        await messagesApi.createMessageTemplate(formData);
      }

      onRefresh();
      handleCloseDialog();
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to save template");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedTemplate) return;

    setLoading(true);
    try {
      await messagesApi.deleteMessageTemplate(selectedTemplate.id);
      onRefresh();
      setDeleteDialogOpen(false);
      setSelectedTemplate(null);
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to delete template");
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicate = async (template: MessageTemplate) => {
    setLoading(true);
    try {
      await messagesApi.createMessageTemplate({
        ...template,
        name: `${template.name} (Copy)`,
        created_by: undefined, // Let backend set this
      });
      onRefresh();
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to duplicate template");
    } finally {
      setLoading(false);
    }
  };

  const getTemplateTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      leave_approval: "bg-green-100 text-green-800",
      leave_rejection: "bg-red-100 text-red-800",
      payment_reminder: "bg-amber-100 text-amber-800",
      attendance_warning: "bg-orange-100 text-orange-800",
      medical_alert: "bg-red-100 text-red-800",
      announcement: "bg-blue-100 text-blue-800",
      general: "bg-gray-100 text-gray-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Message Templates</h2>
          <p className="text-gray-600">
            Manage pre-defined message templates for common scenarios
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedTemplate ? "Edit Template" : "Create New Template"}
              </DialogTitle>
              <DialogDescription>
                {selectedTemplate
                  ? "Update your message template below."
                  : "Create a new message template for common communication scenarios."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Enter template name..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="template_type">Template Type</Label>
                  <Select
                    value={formData.template_type}
                    onValueChange={(value) =>
                      handleInputChange("template_type", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="announcement">Announcement</SelectItem>
                      <SelectItem value="leave_approval">
                        Leave Approval
                      </SelectItem>
                      <SelectItem value="leave_rejection">
                        Leave Rejection
                      </SelectItem>
                      <SelectItem value="payment_reminder">
                        Payment Reminder
                      </SelectItem>
                      <SelectItem value="attendance_warning">
                        Attendance Warning
                      </SelectItem>
                      <SelectItem value="medical_alert">
                        Medical Alert
                      </SelectItem>
                      <SelectItem value="general">General Message</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject_template">Subject Template</Label>
                <Input
                  id="subject_template"
                  value={formData.subject_template}
                  onChange={(e) =>
                    handleInputChange("subject_template", e.target.value)
                  }
                  placeholder="Enter subject template..."
                  required
                />
                <p className="text-sm text-gray-500">
                  You can use variables like {`{student_name}`},{" "}
                  {`{class_name}`}, etc.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="content_template">Content Template</Label>
                <Textarea
                  id="content_template"
                  value={formData.content_template}
                  onChange={(e) =>
                    handleInputChange("content_template", e.target.value)
                  }
                  placeholder="Enter your message template content..."
                  rows={8}
                  required
                />
                <p className="text-sm text-gray-500">
                  Use placeholders for dynamic content. Example: "Dear{" "}
                  {`{student_name}`}, your attendance for {`{month}`} is{" "}
                  {`{attendance_percentage}`}%"
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    handleInputChange("is_active", checked)
                  }
                />
                <Label htmlFor="is_active">Active Template</Label>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseDialog}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      {selectedTemplate ? "Update Template" : "Create Template"}
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="announcement">Announcements</SelectItem>
                <SelectItem value="leave_approval">Leave Approval</SelectItem>
                <SelectItem value="leave_rejection">Leave Rejection</SelectItem>
                <SelectItem value="payment_reminder">
                  Payment Reminders
                </SelectItem>
                <SelectItem value="attendance_warning">
                  Attendance Warnings
                </SelectItem>
                <SelectItem value="medical_alert">Medical Alerts</SelectItem>
                <SelectItem value="general">General</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Templates Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            {filteredTemplates.length} Template
            {filteredTemplates.length !== 1 ? "s" : ""} Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Created Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTemplates.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-gray-500"
                  >
                    <FileText className="w-12 h-12 mx-auto mb-4" />
                    <p>No templates found</p>
                    <p className="text-sm">
                      Create your first template to get started
                    </p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredTemplates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        {template.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={getTemplateTypeColor(template.template_type)}
                      >
                        {template.template_type.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {template.subject_template}
                    </TableCell>
                    <TableCell>
                      {template.is_active ? (
                        <Badge
                          variant="default"
                          className="bg-green-100 text-green-800 hover:bg-green-100"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-gray-100 text-gray-800"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {template.created_by_details?.first_name}{" "}
                      {template.created_by_details?.last_name}
                    </TableCell>
                    <TableCell>{formatDate(template.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDuplicate(template)}
                          disabled={loading}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDialog(template)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <AlertDialog
                          open={
                            deleteDialogOpen &&
                            selectedTemplate?.id === template.id
                          }
                          onOpenChange={setDeleteDialogOpen}
                        >
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedTemplate(template)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the template "
                                {template.name}". This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={handleDelete}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete Template
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
