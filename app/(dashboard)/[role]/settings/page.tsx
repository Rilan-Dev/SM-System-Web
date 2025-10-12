// /app/admin/settings/page.tsx
"use client";

import Layout from "@/components/layout/Layout";
import RoleGate from "@/components/RoleGate";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState } from "react";
import { examsApi } from "@/lib/api";
import { EvaluationType, Marklist } from "@/types";
import { useToast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import MarklistForm from "@/components/forms/MarklistForm";
import MarksUploadForm from "@/components/forms/MarksUploadForm";
import Link from "next/link";

export default function SettingsPage() {
  const { toast } = useToast();
  const [evaluationTypes, setEvaluationTypes] = useState<EvaluationType[]>([]);
  const [loadingEvalTypes, setLoadingEvalTypes] = useState<boolean>(false);
  const [newEvalName, setNewEvalName] = useState("");
  const [newEvalDesc, setNewEvalDesc] = useState("");

  const [marklists, setMarklists] = useState<Marklist[]>([]);
  const [subjects, setSubjects] = useState<{ name: string; count: number }[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [loadingMarklists, setLoadingMarklists] = useState<boolean>(false);
  const [query, setQuery] = useState<string>("");
  const [viewId, setViewId] = useState<number | null>(null);
  const [uploadId, setUploadId] = useState<number | null>(null);
  const [viewMarklist, setViewMarklist] = useState<Marklist | null>(null);
  const [viewMarks, setViewMarks] = useState<any[]>([]);
  const [viewLoadingMarklist, setViewLoadingMarklist] = useState<boolean>(false);
  const [viewLoadingMarks, setViewLoadingMarks] = useState<boolean>(false);
  const [approving, setApproving] = useState<boolean>(false);

  useEffect(() => {
    const fetchEvalTypes = async () => {
      try {
        setLoadingEvalTypes(true);
        const res = await examsApi.getEvaluationTypes();
        const data = res.data?.results ?? res.data ?? [];
        setEvaluationTypes(data);
      } catch (e: any) {
        toast({ title: "Failed to load evaluation types", description: e?.message ?? "Unknown error", variant: "destructive" });
      } finally {
        setLoadingEvalTypes(false);
      }
    };
    fetchEvalTypes();

    const fetchMarklists = async () => {
      try {
        setLoadingMarklists(true);
        const res = await examsApi.getMarklists();
        const list = res.data?.results ?? res.data ?? [];
        setMarklists(list);
        const counts = list.reduce<Record<string, number>>((acc, ml) => {
          const key = ml.subject_name?.trim();
          if (!key) return acc;
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {});
        setSubjects(Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name)));
      } catch (e: any) {
        // Don't block settings load if marklists fail
      } finally {
        setLoadingMarklists(false);
      }
    };
    fetchMarklists();
  }, [toast]);

  const addEvaluationType = async () => {
    if (!newEvalName.trim()) {
      toast({ title: "Name is required" });
      return;
    }
    try {
      const res = await examsApi.createEvaluationType({ name: newEvalName.trim(), description: newEvalDesc.trim() || undefined });
      const created = res.data;
      setEvaluationTypes((prev) => [created, ...prev]);
      setNewEvalName("");
      setNewEvalDesc("");
      toast({ title: "Evaluation type created" });
    } catch (e: any) {
      toast({ title: "Failed to create evaluation type", description: e?.message ?? "Unknown error", variant: "destructive" });
    }
  };

  const handleCreated = async () => {
    setCreateOpen(false);
    toast({ title: "Marklist created" });
    // Refresh subjects list from marklists
    try {
      setLoadingMarklists(true);
      const res = await examsApi.getMarklists();
      const list = res.data?.results ?? res.data ?? [];
      setMarklists(list);
      const counts = list.reduce<Record<string, number>>((acc, ml) => {
        const key = ml.subject_name?.trim();
        if (!key) return acc;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});
      setSubjects(Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name)));
    } catch { } finally { setLoadingMarklists(false); }
  };

  // View dialog data loading
  useEffect(() => {
    const loadViewData = async () => {
      if (!viewId) {
        setViewMarklist(null);
        setViewMarks([]);
        return;
      }
      try {
        setViewLoadingMarklist(true);
        const mlRes = await examsApi.getMarklistById(Number(viewId));
        setViewMarklist(mlRes.data ?? mlRes);
      } catch (e: any) {
        toast({ title: "Failed to load marklist", description: e?.message ?? "Unknown error", variant: "destructive" });
      } finally {
        setViewLoadingMarklist(false);
      }
      try {
        setViewLoadingMarks(true);
        const marksRes = await examsApi.getStudentMarks({ marklist: Number(viewId) });
        setViewMarks(marksRes.data?.results ?? marksRes.data ?? []);
      } catch (e: any) {
        toast({ title: "Failed to load marks", description: e?.message ?? "Unknown error", variant: "destructive" });
      } finally {
        setViewLoadingMarks(false);
      }
    };
    loadViewData();
  }, [viewId, toast]);

  const approve = async () => {
    if (!viewId) return;
    try {
      setApproving(true);
      await examsApi.approveMarklist(Number(viewId));
      toast({ title: "Marklist approved" });
      // refresh marklist
      const mlRes = await examsApi.getMarklistById(Number(viewId));
      setViewMarklist(mlRes.data ?? mlRes);
    } catch (e: any) {
      toast({ title: "Failed to approve", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setApproving(false);
    }
  };

  return (
    <RoleGate>
      <Layout>
        <div className="p-6 space-y-6">
          <h1 className="text-2xl font-bold">Admin Settings</h1>

          <Tabs defaultValue="general" className="space-y-6">
            <TabsList>
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="academic">Academic</TabsTrigger>
              <TabsTrigger value="exams">Exams</TabsTrigger>
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="general">
              <Card>
                <CardHeader>
                  <CardTitle>General Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>School Name</Label>
                    <Input placeholder="Enter school name" />
                  </div>
                  <div>
                    <Label>Academic Year</Label>
                    <Input placeholder="2025-2026" />
                  </div>
                  <div>
                    <Label>Timezone</Label>
                    <Input placeholder="Asia/Kolkata" />
                  </div>
                  <Button>Save Changes</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="academic">
              <Card>
                <CardHeader>
                  <CardTitle>Academic Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Grading System</Label>
                    <Input placeholder="e.g. GPA, Percentage" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Enable Attendance Tracking</span>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Enable Timetable Module</span>
                    <Switch />
                  </div>
                  <Button>Save Changes</Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Exams Settings */}
            <TabsContent value="exams">
              <Card>
                <CardHeader>
                  <CardTitle>Exams Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Evaluation Types */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold">Evaluation Types</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Input placeholder="Name (e.g., Midterm)" value={newEvalName} onChange={(e) => setNewEvalName(e.target.value)} />
                      <Input placeholder="Description (optional)" value={newEvalDesc} onChange={(e) => setNewEvalDesc(e.target.value)} />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={addEvaluationType}>Add Evaluation Type</Button>
                    </div>
                    <Separator />
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Created</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingEvalTypes ? (
                            <TableRow>
                              <TableCell colSpan={3}>Loading...</TableCell>
                            </TableRow>
                          ) : evaluationTypes.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3}>No evaluation types found</TableCell>
                            </TableRow>
                          ) : (
                            evaluationTypes.map((et) => (
                              <TableRow key={et.id}>
                                <TableCell>{et.name}</TableCell>
                                <TableCell>{et.description ?? "-"}</TableCell>
                                <TableCell>{new Date(et.created_at).toLocaleString()}</TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* Marklists & Subjects */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Marklists & Subjects</h3>
                      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                        <DialogTrigger asChild>
                          <Button>Create Marklist</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-xl">
                          <DialogHeader>
                            <DialogTitle>Create Marklist</DialogTitle>
                          </DialogHeader>
                          <MarklistForm onCreated={handleCreated} />
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Subject</TableHead>
                            <TableHead>Marklists</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {subjects.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={3}>No subjects found</TableCell>
                            </TableRow>
                          ) : (
                            subjects.map((s) => (
                              <TableRow key={s.name}>
                                <TableCell>{s.name}</TableCell>
                                <TableCell>{s.count}</TableCell>
                                <TableCell>
                                  <Button variant="secondary" size="sm" onClick={() => { setQuery(s.name); const el = document.getElementById("marklists-section"); el?.scrollIntoView({ behavior: "smooth" }); }}>View Marklists</Button>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  {/* All Marklists centralized */}
                  <div className="space-y-3" id="marklists-section">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">All Marklists</h3>
                    </div>
                    <div className="flex gap-2">
                      <Input placeholder="Search by subject, class, section, evaluation type" value={query} onChange={(e) => setQuery(e.target.value)} />
                      <Button variant="secondary" onClick={() => setQuery("")}>Clear</Button>
                    </div>
                    <div className="border rounded-md">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Subject</TableHead>
                            <TableHead>Evaluation</TableHead>
                            <TableHead>Class</TableHead>
                            <TableHead>Section</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {loadingMarklists ? (
                            <TableRow>
                              <TableCell colSpan={6}>Loading...</TableCell>
                            </TableRow>
                          ) : (marklists.filter((m) => {
                            const q = query.trim().toLowerCase();
                            if (!q) return true;
                            return [m.subject_name, m.class_details?.name, m.section_details?.name, m.evaluation_type_details?.name]
                              .filter(Boolean)
                              .some((s) => String(s).toLowerCase().includes(q));
                          }).length === 0) ? (
                            <TableRow>
                              <TableCell colSpan={6}>No marklists found</TableCell>
                            </TableRow>
                          ) : (
                            marklists
                              .filter((m) => {
                                const q = query.trim().toLowerCase();
                                if (!q) return true;
                                return [m.subject_name, m.class_details?.name, m.section_details?.name, m.evaluation_type_details?.name]
                                  .filter(Boolean)
                                  .some((s) => String(s).toLowerCase().includes(q));
                              })
                              .map((m) => (
                                <TableRow key={m.id}>
                                  <TableCell>{m.subject_name}</TableCell>
                                  <TableCell>{m.evaluation_type_details?.name ?? m.evaluation_type}</TableCell>
                                  <TableCell>{m.class_details?.name ?? m.class_id}</TableCell>
                                  <TableCell>{m.section_details?.name ?? m.section_id}</TableCell>
                                  <TableCell>{m.is_approved ? "Approved" : "Pending"}</TableCell>
                                  <TableCell>
                                    <div className="flex gap-2">
                                      <Button size="sm" onClick={() => setViewId(Number(m.id))}>View</Button>
                                      <Button size="sm" variant="secondary" onClick={() => setUploadId(Number(m.id))}>Upload Marks</Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>User & Role Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Default Role for New Users</Label>
                    <Input placeholder="Student / Teacher / Staff" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Allow Teachers to Create Courses</span>
                    <Switch />
                  </div>
                  <Button>Update Roles</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Email Notifications</span>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">SMS Alerts</span>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Push Notifications</span>
                    <Switch />
                  </div>
                  <Button>Save Preferences</Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Enable Two-Factor Authentication</span>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Force Strong Passwords</span>
                    <Switch />
                  </div>
                  <div>
                    <Label>Backup & Export Data</Label>
                    <Button className="mt-2">Download Backup</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </Layout>
      {/* View Marklist Dialog */}
      <Dialog open={viewId !== null} onOpenChange={(open) => !open && setViewId(null)}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>View Marklist</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {viewLoadingMarklist ? (
              <div>Loading marklist...</div>
            ) : viewMarklist ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Subject</div>
                  <div className="font-medium">{viewMarklist.subject_name}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Evaluation</div>
                  <div className="font-medium">{viewMarklist.evaluation_type_details?.name ?? viewMarklist.evaluation_type}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Class</div>
                  <div className="font-medium">{viewMarklist.class_details?.name ?? viewMarklist.class_id}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Section</div>
                  <div className="font-medium">{viewMarklist.section_details?.name ?? viewMarklist.section_id}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Status</div>
                  <div className="font-medium">{viewMarklist.is_approved ? "Approved" : "Pending"}</div>
                </div>
              </div>
            ) : (
              <div>No marklist data</div>
            )}

            <div className="flex gap-2">
              {!viewMarklist?.is_approved && (
                <Button onClick={approve} disabled={approving}>{approving ? "Approving..." : "Approve Marklist"}</Button>
              )}
              <Button variant="secondary" onClick={() => { setUploadId(viewId!); }}>Upload Marks</Button>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Roll</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {viewLoadingMarks ? (
                    <TableRow>
                      <TableCell colSpan={4}>Loading marks...</TableCell>
                    </TableRow>
                  ) : viewMarks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4}>No marks uploaded</TableCell>
                    </TableRow>
                  ) : (
                    viewMarks.map((mk: any) => (
                      <TableRow key={mk.id}>
                        <TableCell>{mk.student_details?.full_name ?? mk.student}</TableCell>
                        <TableCell>{mk.student_details?.roll_number ?? "-"}</TableCell>
                        <TableCell>{mk.marks_obtained ?? mk.marks}</TableCell>
                        <TableCell>{mk.remarks ?? "-"}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {/* Upload Marks Dialog */}
      <Dialog open={uploadId !== null} onOpenChange={(open) => !open && setUploadId(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload Marks</DialogTitle>
          </DialogHeader>
          {uploadId !== null && (
            <MarksUploadForm marklistId={Number(uploadId)} onUploaded={() => {
              toast({ title: "Marks uploaded" }); setUploadId(null); if (viewId) { // refresh marks when viewing
                (async () => {
                  try {
                    setViewLoadingMarks(true);
                    const marksRes = await examsApi.getStudentMarks({ marklist: Number(viewId) });
                    setViewMarks(marksRes.data?.results ?? marksRes.data ?? []);
                  } catch { } finally { setViewLoadingMarks(false); }
                })();
              }
            }} />
          )}
        </DialogContent>
      </Dialog>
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
