// /app/admin/settings/page.tsx
"use client";

import Layout from "@/components/layout/Layout";
import RoleGate from "@/components/RoleGate";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ComingSoon from "@/components/widgets/comming_soon";

export default function SettingsPage() {
  return (
    <RoleGate>
      <Layout>
        <ComingSoon title="Settings Page" />
      </Layout>
    </RoleGate>
  );
}

// {/* <div className="p-6 space-y-6">
//           <h1 className="text-2xl font-bold">Admin Settings</h1>

//           <Tabs defaultValue="general" className="space-y-6">
//             <TabsList>
//               <TabsTrigger value="general">General</TabsTrigger>
//               <TabsTrigger value="academic">Academic</TabsTrigger>
//               <TabsTrigger value="users">User Management</TabsTrigger>
//               <TabsTrigger value="notifications">Notifications</TabsTrigger>
//               <TabsTrigger value="security">Security</TabsTrigger>
//             </TabsList>

//             {/* General Settings */}
//             <TabsContent value="general">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>General Settings</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium">
//                       School Name
//                     </label>
//                     <Input placeholder="Enter school name" />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium">
//                       Academic Year
//                     </label>
//                     <Input placeholder="2025-2026" />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium">
//                       Timezone
//                     </label>
//                     <Input placeholder="Asia/Kolkata" />
//                   </div>
//                   <Button>Save Changes</Button>
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             {/* Academic Settings */}
//             <TabsContent value="academic">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Academic Settings</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium">
//                       Grading System
//                     </label>
//                     <Input placeholder="e.g. GPA, Percentage" />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Enable Attendance Tracking
//                     </span>
//                     <Switch />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Enable Timetable Module
//                     </span>
//                     <Switch />
//                   </div>
//                   <Button>Save Changes</Button>
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             {/* User Management */}
//             <TabsContent value="users">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>User & Role Management</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium">
//                       Default Role for New Users
//                     </label>
//                     <Input placeholder="Student / Teacher / Staff" />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Allow Teachers to Create Courses
//                     </span>
//                     <Switch />
//                   </div>
//                   <Button>Update Roles</Button>
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             {/* Notifications */}
//             <TabsContent value="notifications">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Notification Settings</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Email Notifications
//                     </span>
//                     <Switch />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">SMS Alerts</span>
//                     <Switch />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Push Notifications
//                     </span>
//                     <Switch />
//                   </div>
//                   <Button>Save Preferences</Button>
//                 </CardContent>
//               </Card>
//             </TabsContent>

//             {/* Security */}
//             <TabsContent value="security">
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Security Settings</CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Enable Two-Factor Authentication
//                     </span>
//                     <Switch />
//                   </div>
//                   <div className="flex items-center justify-between">
//                     <span className="text-sm font-medium">
//                       Force Strong Passwords
//                     </span>
//                     <Switch />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium">
//                       Backup & Export Data
//                     </label>
//                     <Button className="mt-2">Download Backup</Button>
//                   </div>
//                 </CardContent>
//               </Card>
//             </TabsContent>
//           </Tabs>
//         </div> */}
