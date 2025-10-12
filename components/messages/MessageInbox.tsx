// components/messages/MessageInbox.tsx
import { useState, useMemo } from "react";
import { Message } from "@/types";
import {
  Search,
  Filter,
  RefreshCw,
  Eye,
  Clock,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Mail,
  MailOpen,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";

interface MessageInboxProps {
  messages: Message[];
  loading: boolean;
  onMarkAsRead: (messageId: number) => void;
  onRefresh: () => void;
}

export default function MessageInbox({
  messages,
  loading,
  onMarkAsRead,
  onRefresh,
}: MessageInboxProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      const matchesSearch =
        message.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        message.sender_details?.username
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesType =
        filterType === "all" || message.message_type === filterType;
      const matchesPriority =
        filterPriority === "all" || message.priority === filterPriority;

      return matchesSearch && matchesType && matchesPriority;
    });
  }, [messages, searchTerm, filterType, filterPriority]);

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "urgent":
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case "high":
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case "medium":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-green-100 text-green-800 border-green-200";
    }
  };

  const getMessageTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      announcement: "bg-blue-100 text-blue-800",
      leave_request: "bg-purple-100 text-purple-800",
      payment_reminder: "bg-amber-100 text-amber-800",
      medical_alert: "bg-red-100 text-red-800",
      general: "bg-gray-100 text-gray-800",
    };
    return colors[type] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex justify-center items-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Message List */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon" onClick={onRefresh}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="announcement">Announcements</SelectItem>
              <SelectItem value="leave_request">Leave Requests</SelectItem>
              <SelectItem value="payment_reminder">
                Payment Reminders
              </SelectItem>
              <SelectItem value="medical_alert">Medical Alerts</SelectItem>
              <SelectItem value="general">General</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {filteredMessages.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Mail className="w-12 h-12 mb-4" />
                <p>No messages found</p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map((message) => (
              <Card
                key={message.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedMessage?.id === message.id
                    ? "ring-2 ring-blue-500"
                    : ""
                } ${!message.is_read ? "bg-blue-50 border-blue-200" : ""}`}
                onClick={() => {
                  setSelectedMessage(message);
                  if (!message.is_read) {
                    onMarkAsRead(message.id);
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage
                          src={`https://avatar.vercel.sh/${message.sender_details?.username}.png`}
                        />
                        <AvatarFallback>
                          {message.sender_details?.first_name?.[0]}
                          {message.sender_details?.last_name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">
                          {message.sender_details?.first_name}{" "}
                          {message.sender_details?.last_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {message.sender_details?.role}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {getPriorityIcon(message.priority)}
                      {!message.is_read && (
                        <Badge
                          variant="default"
                          className="bg-blue-500 text-white h-2 w-2 p-0"
                        />
                      )}
                    </div>
                  </div>

                  <h4
                    className={`font-semibold mb-1 ${
                      !message.is_read ? "text-blue-900" : ""
                    }`}
                  >
                    {message.subject}
                  </h4>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                    {message.content}
                  </p>

                  <div className="flex justify-between items-center">
                    <div className="flex gap-1">
                      <Badge
                        variant="secondary"
                        className={`text-xs ${getMessageTypeColor(
                          message.message_type
                        )}`}
                      >
                        {message.message_type.replace("_", " ")}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${getPriorityColor(
                          message.priority
                        )}`}
                      >
                        {message.priority}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(message.created_at)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Message Detail */}
      <div className="lg:col-span-2">
        {selectedMessage ? (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">
                    {selectedMessage.subject}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage
                        src={`https://avatar.vercel.sh/${selectedMessage.sender_details?.username}.png`}
                      />
                      <AvatarFallback>
                        {selectedMessage.sender_details?.first_name?.[0]}
                        {selectedMessage.sender_details?.last_name?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">
                        {selectedMessage.sender_details?.first_name}{" "}
                        {selectedMessage.sender_details?.last_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedMessage.sender_details?.role} •{" "}
                        {formatDate(selectedMessage.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Badge
                    variant="secondary"
                    className={getMessageTypeColor(
                      selectedMessage.message_type
                    )}
                  >
                    {selectedMessage.message_type.replace("_", " ")}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={getPriorityColor(selectedMessage.priority)}
                  >
                    {getPriorityIcon(selectedMessage.priority)}
                    <span className="ml-1">{selectedMessage.priority}</span>
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Recipient Information */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Recipient Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Recipient Type:</span>
                    <span className="ml-2 font-medium">
                      {selectedMessage.recipient_type}
                    </span>
                  </div>
                  {selectedMessage.recipient_user_details && (
                    <div>
                      <span className="text-gray-600">Recipient User:</span>
                      <span className="ml-2 font-medium">
                        {selectedMessage.recipient_user_details.first_name}{" "}
                        {selectedMessage.recipient_user_details.last_name}
                      </span>
                    </div>
                  )}
                  {selectedMessage.recipient_role && (
                    <div>
                      <span className="text-gray-600">Recipient Role:</span>
                      <span className="ml-2 font-medium">
                        {selectedMessage.recipient_role}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Message Content */}
              <div>
                <h4 className="font-semibold mb-3">Message Content</h4>
                <div className="prose max-w-none bg-white border rounded-lg p-6">
                  {selectedMessage.content
                    .split("\n")
                    .map((paragraph, index) => (
                      <p key={index} className="mb-4 last:mb-0">
                        {paragraph}
                      </p>
                    ))}
                </div>
              </div>

              {/* Message Metadata */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Message Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Sent At:</span>
                    <span className="ml-2 font-medium">
                      {selectedMessage.sent_at
                        ? formatDate(selectedMessage.sent_at)
                        : "Not sent yet"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Requires Response:</span>
                    <span className="ml-2 font-medium">
                      {selectedMessage.requires_response ? "Yes" : "No"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">System Generated:</span>
                    <span className="ml-2 font-medium">
                      {selectedMessage.is_system_generated ? "Yes" : "No"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <span className="ml-2 font-medium">
                      {selectedMessage.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-gray-500">
              <MailOpen className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">Select a message to read</p>
              <p className="text-sm">
                Choose a message from the list to view its contents
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
