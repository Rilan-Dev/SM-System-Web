// components/messages/BulkMessageForm.tsx
import { useState, useMemo } from "react";
import { MessageTemplate } from "@/types";

import {
  Plus,
  CheckCircle,
  XCircle,
  Users,
  LayoutTemplate,
  School,
  Building,
  User,
  Upload,
  Download,
  Send,
} from "lucide-react";
import { messagesApi } from "@/lib/api";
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
import { useAuthStore } from "@/store/useStore";
import { Alert, AlertDescription } from "../ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

interface BulkMessageFormProps {
  templates: MessageTemplate[];
  onMessageSent: () => void;
}

interface RecipientGroup {
  type: "class" | "role" | "individuals";
  classId?: string;
  sectionId?: string;
  role?: string;
  userIds?: string[];
}

export default function BulkMessageForm({
  templates,
  onMessageSent,
}: BulkMessageFormProps) {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const [formData, setFormData] = useState({
    message_type: "announcement",
    subject: "",
    content: "",
    priority: "medium",
    requires_response: false,
  });
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Recipient groups state
  const [recipientGroups, setRecipientGroups] = useState<RecipientGroup[]>([]);
  const [newRecipientGroup, setNewRecipientGroup] = useState<RecipientGroup>({
    type: "class",
  });

  // File upload state
  const [csvData, setCsvData] = useState<any[]>([]);
  const [fileName, setFileName] = useState("");

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find((t) => t.id.toString() === templateId);
    if (template) {
      setFormData((prev) => ({
        ...prev,
        subject: template.subject_template,
        content: template.content_template,
        message_type: template.template_type,
      }));
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddRecipientGroup = () => {
    if (newRecipientGroup.type === "class" && !newRecipientGroup.classId) {
      setError("Please select a class");
      return;
    }
    if (newRecipientGroup.type === "role" && !newRecipientGroup.role) {
      setError("Please select a role");
      return;
    }
    if (
      newRecipientGroup.type === "individuals" &&
      (!newRecipientGroup.userIds || newRecipientGroup.userIds.length === 0)
    ) {
      setError("Please enter at least one user ID");
      return;
    }

    setRecipientGroups((prev) => [...prev, { ...newRecipientGroup }]);
    setNewRecipientGroup({ type: "class" });
    setError("");
  };

  const handleRemoveRecipientGroup = (index: number) => {
    setRecipientGroups((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);

    // Simple CSV parsing (in real app, use a proper CSV parser)
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n");
      const headers = lines[0].split(",").map((h) => h.trim());

      const data = lines
        .slice(1)
        .map((line) => {
          const values = line.split(",").map((v) => v.trim());
          const row: any = {};
          headers.forEach((header, index) => {
            row[header] = values[index];
          });
          return row;
        })
        .filter((row) => row[headers[0]]); // Remove empty rows

      setCsvData(data);
    };
    reader.readAsText(file);
  };

  const estimatedRecipients = useMemo(() => {
    // This would typically call an API to get actual counts
    // For now, we'll return mock estimates
    let count = 0;

    recipientGroups.forEach((group) => {
      switch (group.type) {
        case "class":
          count += group.sectionId ? 40 : 120; // Estimate: 40 per section, 120 per class
          break;
        case "role":
          switch (group.role) {
            case "student":
              count += 500;
              break;
            case "teacher":
              count += 50;
              break;
            default:
              count += 10;
          }
          break;
        case "individuals":
          count += group.userIds?.length || 0;
          break;
      }
    });

    return count;
  }, [recipientGroups]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Validate form
      if (!formData.subject || !formData.content) {
        setError("Please fill in all required fields");
        return;
      }

      if (activeTab === "manual" && recipientGroups.length === 0) {
        setError("Please add at least one recipient group");
        return;
      }

      if (activeTab === "csv" && csvData.length === 0) {
        setError("Please upload a CSV file with recipient data");
        return;
      }

      const payload = {
        ...formData,
        recipient_groups: activeTab === "manual" ? recipientGroups : undefined,
        csv_data: activeTab === "csv" ? csvData : undefined,
      };

      await messagesApi.sendBulkMessage(payload);
      setSuccess("Bulk message sent successfully!");
      onMessageSent();

      // Reset form
      setFormData({
        message_type: "announcement",
        subject: "",
        content: "",
        priority: "medium",
        requires_response: false,
      });
      setRecipientGroups([]);
      setCsvData([]);
      setFileName("");
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to send bulk message");
    } finally {
      setLoading(false);
    }
  };

  const canSendToAll = ["admin", "principal"].includes(user?.role || "");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5" />
          Send Bulk Messages
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {success}
              </AlertDescription>
            </Alert>
          )}

          {/* Template Selection */}
          {templates.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="template">Use Template (Optional)</Label>
              <Select
                value={selectedTemplate}
                onValueChange={handleTemplateChange}
              >
                <SelectTrigger>
                  <LayoutTemplate className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Select a template..." />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem
                      key={template.id}
                      value={template.id.toString()}
                    >
                      {template.name} ({template.template_type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Message Configuration */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="message_type">Message Type</Label>
              <Select
                value={formData.message_type}
                onValueChange={(value) =>
                  handleInputChange("message_type", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="announcement">Announcement</SelectItem>
                  <SelectItem value="payment_reminder">
                    Payment Reminder
                  </SelectItem>
                  <SelectItem value="attendance_alert">
                    Attendance Alert
                  </SelectItem>
                  <SelectItem value="medical_alert">Medical Alert</SelectItem>
                  <SelectItem value="general">General Message</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => handleInputChange("priority", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              value={formData.subject}
              onChange={(e) => handleInputChange("subject", e.target.value)}
              placeholder="Enter message subject..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Message Content</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => handleInputChange("content", e.target.value)}
              placeholder="Write your message here..."
              rows={6}
              required
            />
          </div>

          {/* Recipient Selection Tabs */}
          <div className="space-y-4">
            <Label>Recipient Selection Method</Label>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="manual">Manual Selection</TabsTrigger>
                <TabsTrigger value="csv">CSV Upload</TabsTrigger>
              </TabsList>

              {/* Manual Selection Tab */}
              <TabsContent value="manual" className="space-y-4">
                <div className="border rounded-lg p-4 space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <Select
                      value={newRecipientGroup.type}
                      onValueChange={(
                        value: "class" | "role" | "individuals"
                      ) =>
                        setNewRecipientGroup((prev) => ({
                          ...prev,
                          type: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="class">
                          <School className="w-4 h-4 mr-2 inline" />
                          Class
                        </SelectItem>
                        <SelectItem value="role">
                          <Building className="w-4 h-4 mr-2 inline" />
                          Role
                        </SelectItem>
                        <SelectItem value="individuals">
                          <User className="w-4 h-4 mr-2 inline" />
                          Individual Users
                        </SelectItem>
                      </SelectContent>
                    </Select>

                    {newRecipientGroup.type === "class" && (
                      <>
                        <Input
                          placeholder="Class ID"
                          value={newRecipientGroup.classId || ""}
                          onChange={(e) =>
                            setNewRecipientGroup((prev) => ({
                              ...prev,
                              classId: e.target.value,
                            }))
                          }
                        />
                        <Input
                          placeholder="Section ID (optional)"
                          value={newRecipientGroup.sectionId || ""}
                          onChange={(e) =>
                            setNewRecipientGroup((prev) => ({
                              ...prev,
                              sectionId: e.target.value,
                            }))
                          }
                        />
                      </>
                    )}

                    {newRecipientGroup.type === "role" && (
                      <Select
                        value={newRecipientGroup.role}
                        onValueChange={(value) =>
                          setNewRecipientGroup((prev) => ({
                            ...prev,
                            role: value,
                          }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select role..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="teacher">Teachers</SelectItem>
                          <SelectItem value="student">Students</SelectItem>
                          <SelectItem value="principal">Principals</SelectItem>
                          {canSendToAll && (
                            <SelectItem value="admin">Admins</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    )}

                    {newRecipientGroup.type === "individuals" && (
                      <Input
                        placeholder="User IDs (comma-separated)"
                        value={newRecipientGroup.userIds?.join(", ") || ""}
                        onChange={(e) =>
                          setNewRecipientGroup((prev) => ({
                            ...prev,
                            userIds: e.target.value
                              .split(",")
                              .map((id) => id.trim()),
                          }))
                        }
                      />
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddRecipientGroup}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Recipient Group
                  </Button>
                </div>

                {/* Recipient Groups List */}
                {recipientGroups.length > 0 && (
                  <div className="space-y-2">
                    <Label>Selected Recipient Groups</Label>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Details</TableHead>
                          <TableHead className="w-20">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recipientGroups.map((group, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Badge variant="secondary">{group.type}</Badge>
                            </TableCell>
                            <TableCell>
                              {group.type === "class" && (
                                <>
                                  Class: {group.classId}{" "}
                                  {group.sectionId &&
                                    `, Section: ${group.sectionId}`}
                                </>
                              )}
                              {group.type === "role" && <>Role: {group.role}</>}
                              {group.type === "individuals" && (
                                <>Users: {group.userIds?.join(", ")}</>
                              )}
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  handleRemoveRecipientGroup(index)
                                }
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </TabsContent>

              {/* CSV Upload Tab */}
              <TabsContent value="csv" className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                  <Label htmlFor="csv-upload" className="cursor-pointer">
                    <div className="flex items-center justify-center gap-2">
                      <Download className="w-4 h-4" />
                      <span className="font-medium text-blue-600">
                        {fileName
                          ? `Uploaded: ${fileName}`
                          : "Click to upload CSV file"}
                      </span>
                    </div>
                    <Input
                      id="csv-upload"
                      type="file"
                      accept=".csv"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </Label>
                  <p className="text-sm text-gray-500 mt-2">
                    Upload a CSV file with user data. Expected columns: user_id,
                    email, name
                  </p>
                </div>

                {csvData.length > 0 && (
                  <div className="space-y-2">
                    <Label>Uploaded Data Preview ({csvData.length} rows)</Label>
                    <div className="border rounded-lg max-h-48 overflow-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {Object.keys(csvData[0] || {}).map((header) => (
                              <TableHead key={header}>{header}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {csvData.slice(0, 5).map((row, index) => (
                            <TableRow key={index}>
                              {Object.values(row).map(
                                (value: any, cellIndex) => (
                                  <TableCell key={cellIndex}>{value}</TableCell>
                                )
                              )}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                    {csvData.length > 5 && (
                      <p className="text-sm text-gray-500">
                        Showing first 5 of {csvData.length} rows
                      </p>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Summary and Actions */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <div>
                <p className="font-medium">Message Summary</p>
                <p className="text-sm text-gray-600">
                  Estimated recipients: <strong>{estimatedRecipients}</strong>{" "}
                  users
                </p>
                <p className="text-sm text-gray-600">
                  Priority: <Badge variant="outline">{formData.priority}</Badge>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="requires_response"
                    checked={formData.requires_response}
                    onCheckedChange={(checked) =>
                      handleInputChange("requires_response", checked)
                    }
                  />
                  <Label htmlFor="requires_response">Requires Response</Label>
                </div>

                <Button type="submit" disabled={loading} size="lg">
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Send Bulk Message
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
