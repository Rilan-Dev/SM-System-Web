// components/messages/SendMessageForm.tsx
import { useState } from "react";
import { MessageTemplate } from "@/types";
import { useAuthStore } from "@/store/useStore";
import { messagesApi } from "@/lib/api";
import { Alert, AlertDescription } from "../ui/alert";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Textarea } from "../ui/textarea";
import {
  Clock,
  Globe,
  LayoutTemplate,
  School,
  Send,
  User,
  Users,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Switch } from "../ui/switch";
import { Button } from "../ui/button";

interface SendMessageFormProps {
  templates: MessageTemplate[];
  onMessageSent: () => void;
}

export default function SendMessageForm({
  templates,
  onMessageSent,
}: SendMessageFormProps) {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    message_type: "general",
    subject: "",
    content: "",
    priority: "medium",
    recipient_type: "individual",
    recipient_user: "",
    recipient_role: "",
    recipient_class: "",
    recipient_section: "",
    scheduled_send_time: "",
    requires_response: false,
  });
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [error, setError] = useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate required fields based on recipient type
      if (
        formData.recipient_type === "individual" &&
        !formData.recipient_user
      ) {
        setError("Please select a recipient user");
        return;
      }
      if (formData.recipient_type === "role" && !formData.recipient_role) {
        setError("Please select a recipient role");
        return;
      }
      if (formData.recipient_type === "class" && !formData.recipient_class) {
        setError("Please select a class");
        return;
      }

      await messagesApi.sendMessage(formData);
      onMessageSent();

      // Reset form
      setFormData({
        message_type: "general",
        subject: "",
        content: "",
        priority: "medium",
        recipient_type: "individual",
        recipient_user: "",
        recipient_role: "",
        recipient_class: "",
        recipient_section: "",
        scheduled_send_time: "",
        requires_response: false,
      });
      setSelectedTemplate("");
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const canSendToClass = ["admin", "principal", "teacher"].includes(
    user?.role || ""
  );
  const canSendToAll = ["admin", "principal"].includes(user?.role || "");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="w-5 h-5" />
          Compose New Message
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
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

          <div className="grid grid-cols-2 gap-4">
            {/* Message Type */}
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
                  <SelectItem value="leave_request">Leave Request</SelectItem>
                  <SelectItem value="payment_reminder">
                    Payment Reminder
                  </SelectItem>
                  <SelectItem value="medical_alert">Medical Alert</SelectItem>
                  <SelectItem value="general">General Message</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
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

          {/* Subject */}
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

          {/* Recipient Configuration */}
          <div className="space-y-4">
            <Label>Recipient Configuration</Label>
            <div className="grid grid-cols-2 gap-4">
              <Select
                value={formData.recipient_type}
                onValueChange={(value) =>
                  handleInputChange("recipient_type", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">
                    <User className="w-4 h-4 mr-2 inline" />
                    Individual
                  </SelectItem>
                  <SelectItem value="role">
                    <Users className="w-4 h-4 mr-2 inline" />
                    Role-based
                  </SelectItem>
                  {canSendToClass && (
                    <SelectItem value="class">
                      <School className="w-4 h-4 mr-2 inline" />
                      Class-based
                    </SelectItem>
                  )}
                  {canSendToAll && (
                    <SelectItem value="all">
                      <Globe className="w-4 h-4 mr-2 inline" />
                      All Users
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>

              {/* Dynamic recipient field based on type */}
              {formData.recipient_type === "individual" && (
                <Input
                  placeholder="User ID or search..."
                  value={formData.recipient_user}
                  onChange={(e) =>
                    handleInputChange("recipient_user", e.target.value)
                  }
                />
              )}

              {formData.recipient_type === "role" && (
                <Select
                  value={formData.recipient_role}
                  onValueChange={(value) =>
                    handleInputChange("recipient_role", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="teacher">Teachers</SelectItem>
                    <SelectItem value="student">Students</SelectItem>
                    <SelectItem value="principal">Principals</SelectItem>
                    <SelectItem value="admin">Admins</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {formData.recipient_type === "class" && (
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Class ID"
                    value={formData.recipient_class}
                    onChange={(e) =>
                      handleInputChange("recipient_class", e.target.value)
                    }
                  />
                  <Input
                    placeholder="Section ID (optional)"
                    value={formData.recipient_section}
                    onChange={(e) =>
                      handleInputChange("recipient_section", e.target.value)
                    }
                  />
                </div>
              )}

              {formData.recipient_type === "all" && (
                <div className="text-sm text-gray-500 flex items-center">
                  <Globe className="w-4 h-4 mr-2" />
                  Message will be sent to all active users
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label htmlFor="content">Message Content</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => handleInputChange("content", e.target.value)}
              placeholder="Write your message here..."
              rows={8}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Scheduled Send */}
            <div className="space-y-2">
              <Label
                htmlFor="scheduled_send_time"
                className="flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                Schedule Send (Optional)
              </Label>
              <Input
                type="datetime-local"
                id="scheduled_send_time"
                value={formData.scheduled_send_time}
                onChange={(e) =>
                  handleInputChange("scheduled_send_time", e.target.value)
                }
              />
            </div>

            {/* Options */}
            <div className="space-y-4">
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
              <p className="text-sm text-gray-500">
                When enabled, recipient will be prompted to respond to this
                message
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormData({
                  message_type: "general",
                  subject: "",
                  content: "",
                  priority: "medium",
                  recipient_type: "individual",
                  recipient_user: "",
                  recipient_role: "",
                  recipient_class: "",
                  recipient_section: "",
                  scheduled_send_time: "",
                  requires_response: false,
                });
                setSelectedTemplate("");
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
