"use client";

import { useState, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import RoleGate from "@/components/RoleGate";
import { Message, Notification, MessageTemplate } from "@/types";

import {
  MessageSquare,
  Send,
  Bell,
  Users,
  FileText,
  Plus,
  Mail,
  Inbox,
  Archive,
} from "lucide-react";
import { useAuthStore } from "@/store/useStore";
import { messagesApi } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MessageInbox from "@/components/messages/MessageInbox";
import SendMessageForm from "@/components/messages/SendMessageForm";
import NotificationsPanel from "@/components/messages/NotificationsPanel";
import BulkMessageForm from "@/components/messages/BulkMessageForm";
import MessageTemplates from "@/components/messages/MessageTemplates";

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("inbox");
  const [messages, setMessages] = useState<Message[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState({
    messages: 0,
    notifications: 0,
  });

  const canSendMessages = ["admin", "principal", "teacher"].includes(
    user?.role || ""
  );
  const canSendAnnouncements = ["admin", "principal"].includes(
    user?.role || ""
  );
  const canManageTemplates = ["admin", "principal"].includes(user?.role || "");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [messagesRes, notificationsRes, templatesRes] = await Promise.all([
        messagesApi.getMessages(),
        messagesApi.getNotifications(),
        canManageTemplates
          ? messagesApi.getMessageTemplates()
          : Promise.resolve({ data: [] }),
      ]);

      setMessages(messagesRes.data.results || messagesRes.data);
      setNotifications(notificationsRes.data.results || notificationsRes.data);
      setTemplates(templatesRes.data.results || templatesRes.data);

      // Calculate unread counts
      const unreadMessages = (
        messagesRes.data.results || messagesRes.data
      ).filter((msg: Message) => !msg.is_read).length;
      const unreadNotifications = (
        notificationsRes.data.results || notificationsRes.data
      ).filter((notif: Notification) => !notif.is_read).length;

      setUnreadCount({
        messages: unreadMessages,
        notifications: unreadNotifications,
      });
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMessageSent = () => {
    loadData();
    setActiveTab("inbox");
  };

  const handleMarkAsRead = async (messageId: number) => {
    try {
      await messagesApi.markAsRead(messageId);
      loadData();
    } catch (error) {
      console.error("Error marking message as read:", error);
    }
  };

  const handleMarkAllNotificationsRead = async () => {
    try {
      // This endpoint needs to be added to your API
      await messagesApi.markAllNotificationsRead();
      loadData();
    } catch (error) {
      console.error("Error marking notifications as read:", error);
    }
  };

  return (
    <RoleGate>
      <Layout>
        <div className="container mx-auto p-6 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Messaging Center
              </h1>
              <p className="text-gray-600 mt-2">
                Manage your communications and notifications
              </p>
            </div>
            <div className="flex gap-4">
              <Badge variant="secondary" className="px-3 py-1">
                <Mail className="w-4 h-4 mr-1" />
                {unreadCount.messages} unread messages
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <Bell className="w-4 h-4 mr-1" />
                {unreadCount.notifications} notifications
              </Badge>
            </div>
          </div>

          {/* Main Content */}
          <Card>
            <CardHeader className="pb-3">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger
                    value="inbox"
                    className="flex items-center gap-2"
                  >
                    <Inbox className="w-4 h-4" />
                    Inbox
                    {unreadCount.messages > 0 && (
                      <Badge
                        variant="destructive"
                        className="ml-1 h-5 w-5 p-0 flex items-center justify-center"
                      >
                        {unreadCount.messages}
                      </Badge>
                    )}
                  </TabsTrigger>
                  {canSendMessages && (
                    <>
                      <TabsTrigger
                        value="compose"
                        className="flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        Compose
                      </TabsTrigger>
                      <TabsTrigger
                        value="bulk"
                        className="flex items-center gap-2"
                      >
                        <Users className="w-4 h-4" />
                        Bulk Send
                      </TabsTrigger>
                    </>
                  )}
                  <TabsTrigger
                    value="notifications"
                    className="flex items-center gap-2"
                  >
                    <Bell className="w-4 h-4" />
                    Notifications
                    {unreadCount.notifications > 0 && (
                      <Badge
                        variant="destructive"
                        className="ml-1 h-5 w-5 p-0 flex items-center justify-center"
                      >
                        {unreadCount.notifications}
                      </Badge>
                    )}
                  </TabsTrigger>
                  {canManageTemplates && (
                    <TabsTrigger
                      value="templates"
                      className="flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Templates
                    </TabsTrigger>
                  )}
                </TabsList>

                {/* Tab Contents */}
                <TabsContent value="inbox" className="space-y-4">
                  <MessageInbox
                    messages={messages}
                    loading={loading}
                    onMarkAsRead={handleMarkAsRead}
                    onRefresh={loadData}
                  />
                </TabsContent>

                {canSendMessages && (
                  <>
                    <TabsContent value="compose">
                      <SendMessageForm
                        templates={templates}
                        onMessageSent={handleMessageSent}
                      />
                    </TabsContent>

                    <TabsContent value="bulk">
                      <BulkMessageForm
                        templates={templates}
                        onMessageSent={handleMessageSent}
                      />
                    </TabsContent>
                  </>
                )}

                <TabsContent value="notifications">
                  <NotificationsPanel
                    notifications={notifications}
                    onMarkAllRead={handleMarkAllNotificationsRead}
                    onRefresh={loadData}
                  />
                </TabsContent>

                {canManageTemplates && (
                  <TabsContent value="templates">
                    <MessageTemplates
                      templates={templates}
                      onRefresh={loadData}
                    />
                  </TabsContent>
                )}
              </Tabs>
            </CardHeader>
          </Card>
        </div>
      </Layout>
    </RoleGate>
  );
}
