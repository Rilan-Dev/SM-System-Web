"use client";

import { useEffect, useMemo, useState } from "react";
import RoleGate from "@/components/RoleGate";
import Layout from "@/components/layout/Layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MarklistForm from "@/components/forms/MarklistForm";
import MarksUploadForm from "@/components/forms/MarksUploadForm";
import { examsApi, attendanceApi, classesApi } from "@/lib/api";
import type { Marklist, StudentMark, Student, Class, Section, EvaluationType, AcademicYear } from "@/types";
import { useStore } from "@/store/useStore";
import { Search, RefreshCw, Plus, Eye, Upload, CheckCircle, Loader2, BookOpen, Users, FileText, Calendar, Award } from "lucide-react";

type ViewMode = "list" | "create" | "view" | "upload";

export default function MarklistsSPA({
  initialView = "list",
  marklistId,
  hideCreate = false,
}: {
  initialView?: ViewMode;
  marklistId?: number;
  hideCreate?: boolean;
}) {
  const { toast } = useToast();
  const { user } = useStore();
  const isAdmin = (user?.role ?? "") === "admin";

  // Global navigation state
  const [activeTab, setActiveTab] = useState<ViewMode>(initialView);

  // List state
  const [marklists, setMarklists] = useState<Marklist[]>([]);
  const [loadingMarklists, setLoadingMarklists] = useState<boolean>(true);
  const [query, setQuery] = useState<string>("");
  const [approvingId, setApprovingId] = useState<number | null>(null);

  // View state
  const [viewId, setViewId] = useState<number | null>(marklistId ?? null);
  const [viewMarklist, setViewMarklist] = useState<Marklist | null>(null);
  const [viewMarks, setViewMarks] = useState<StudentMark[]>([]);
  const [viewLoadingMarklist, setViewLoadingMarklist] = useState<boolean>(false);
  const [viewLoadingMarks, setViewLoadingMarks] = useState<boolean>(false);
  const [approvingView, setApprovingView] = useState<boolean>(false);

  // Upload state
  const [uploadId, setUploadId] = useState<number | null>(null);
  const [uploadMarklist, setUploadMarklist] = useState<Marklist | null>(null);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(false);
  const [submittingMarks, setSubmittingMarks] = useState<boolean>(false);
  const [entries, setEntries] = useState<Array<{ student: number; marks_obtained: number; remarks?: string }>>([]);

  // Upload loading states
  const [loadingUploadDefaults, setLoadingUploadDefaults] = useState<boolean>(false);
  const [loadingClasses, setLoadingClasses] = useState<boolean>(false);
  const [loadingSections, setLoadingSections] = useState<boolean>(false);

  // Initialize selected view
  useEffect(() => {
    if (initialView === "view" && marklistId) {
      setActiveTab("list"); // keep tabs on list/create, open view in dialog
      setViewId(marklistId);
    } else if (initialView === "upload" && marklistId) {
      setActiveTab("list");
      setUploadId(marklistId);
    } else {
      setActiveTab(initialView);
    }
  }, [initialView, marklistId]);

  // Load marklists
  const loadMarklists = async () => {
    try {
      setLoadingMarklists(true);
      const res = await examsApi.getMarklists();
      setMarklists(res.data?.results ?? res.data ?? []);
    } catch (e: any) {
      toast({ title: "Failed to load marklists", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setLoadingMarklists(false);
    }
  };

  useEffect(() => { loadMarklists(); }, []);

  // Filtered list
  const filteredMarklists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return marklists;
    return marklists.filter((m) => {
      const subject = (m.subject_name ?? "").toLowerCase();
      const evalName = (m.evaluation_type_details?.name ?? String(m.evaluation_type ?? "")).toLowerCase();
      const cls = String(m.class_details?.name ?? m.class_id ?? "").toLowerCase();
      const sec = String(m.section_details?.name ?? m.section_id ?? "").toLowerCase();
      return subject.includes(q) || evalName.includes(q) || cls.includes(q) || sec.includes(q);
    });
  }, [query, marklists]);

  // Approve from list
  const approveFromList = async (id: number) => {
    if (!isAdmin) {
      toast({ title: "Not allowed", description: "Only admin can approve marklists", variant: "destructive" });
      return;
    }
    try {
      setApprovingId(id);
      await examsApi.approveMarklist(id);
      toast({ title: "Marklist approved" });
      await loadMarklists();
    } catch (e: any) {
      toast({ title: "Failed to approve", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setApprovingId(null);
    }
  };

  // View handlers
  const loadViewData = async (id: number) => {
    try {
      setViewLoadingMarklist(true);
      const res = await examsApi.getMarklistById(id);
      setViewMarklist(res.data);
    } catch (e: any) {
      toast({ title: "Failed to load marklist", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setViewLoadingMarklist(false);
    }

    try {
      setViewLoadingMarks(true);
      const marksRes = await examsApi.getStudentMarks({ marklist: id });
      setViewMarks(marksRes.data?.results ?? marksRes.data ?? []);
    } catch (e: any) {
      toast({ title: "Failed to load marks", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setViewLoadingMarks(false);
    }
  };

  useEffect(() => {
    if (viewId !== null) {
      loadViewData(viewId);
    } else {
      setViewMarklist(null);
      setViewMarks([]);
    }
  }, [viewId]);

  const approveInView = async () => {
    if (!viewId) return;
    if (!isAdmin) {
      toast({ title: "Not allowed", description: "Only admin can approve marklists", variant: "destructive" });
      return;
    }
    try {
      setApprovingView(true);
      await examsApi.approveMarklist(viewId);
      toast({ title: "Marklist approved" });
      await loadViewData(viewId);
      await loadMarklists();
    } catch (e: any) {
      toast({ title: "Failed to approve", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setApprovingView(false);
    }
  };

  // --- Upload helpers: filtered student list and grid entry ---
  const loadUploadDefaults = async (id: number) => {
    try {
      setLoadingUploadDefaults(true);
      const res = await examsApi.getMarklistById(id);
      const mk = res.data;
      setUploadMarklist(mk);

      // Load classes if not loaded
      if (classes.length === 0) {
        try {
          setLoadingClasses(true);
          const clsRes = await classesApi.getAll();
          setClasses(clsRes.data ?? []);
        } catch (e) {
          toast({ title: "Failed to load classes", description: "Could not fetch class data", variant: "destructive" });
        } finally {
          setLoadingClasses(false);
        }
      }

      // Default to marklist class/section
      const clsId = Number(mk.class_id ?? mk.class_details?.id ?? mk.class_details);
      const secId = Number(mk.section_id ?? mk.section_details?.id ?? mk.section_details);
      setSelectedClassId(Number.isFinite(clsId) ? clsId : null);

      // Load sections for class
      if (Number.isFinite(clsId)) {
        try {
          setLoadingSections(true);
          const secsRes = await classesApi.getSections(clsId);
          setSections(secsRes.data ?? []);
        } catch (e) {
          toast({ title: "Failed to load sections", description: "Could not fetch section data", variant: "destructive" });
          setSections([]);
        } finally {
          setLoadingSections(false);
        }
      } else {
        setSections([]);
      }

      setSelectedSectionId(Number.isFinite(secId) ? secId : null);

      // Load students by default filter if both present
      if (Number.isFinite(clsId) && Number.isFinite(secId)) {
        await loadStudentsByFilter(clsId, secId);
      } else {
        setStudents([]);
        setEntries([]);
      }
    } catch (e: any) {
      toast({ title: "Failed to load marklist", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setLoadingUploadDefaults(false);
    }
  };

  const loadStudentsByFilter = async (clsId: number, secId: number) => {
    try {
      setLoadingStudents(true);
      const res = await attendanceApi.getStudentsByFilter(clsId, secId);
      const data = (res.data?.results ?? res.data ?? []) as Student[];
      setStudents(data);
      // Initialize entries for bulk upload
      setEntries(
        data.map((s) => ({ student: Number(s.id), marks_obtained: 0, remarks: "" }))
      );
    } catch (e: any) {
      toast({ title: "Failed to load students", description: e?.message ?? "Unknown error", variant: "destructive" });
      setStudents([]);
      setEntries([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const onSelectClass = async (value: string) => {
    const id = Number(value);
    setSelectedClassId(id);
    // Load sections for selected class
    try {
      setLoadingSections(true);
      const secsRes = await classesApi.getSections(id);
      setSections(secsRes.data ?? []);
    } catch {
      toast({ title: "Failed to load sections", description: "Could not fetch section data", variant: "destructive" });
      setSections([]);
    } finally {
      setLoadingSections(false);
    }
    // Reset selection-dependent data
    setSelectedSectionId(null);
    setStudents([]);
    setEntries([]);
  };

  const onSelectSection = async (value: string) => {
    const id = Number(value);
    setSelectedSectionId(id);
    if (selectedClassId && id) {
      await loadStudentsByFilter(selectedClassId, id);
    }
  };

  const updateEntry = (studentId: number, field: "marks_obtained" | "remarks", value: number | string) => {
    setEntries((prev) => prev.map((e) => (e.student === studentId ? { ...e, [field]: value } : e)));
  };

  const submitBulkMarks = async () => {
    if (uploadId === null) return;
    try {
      setSubmittingMarks(true);
      await examsApi.bulkUploadMarks(uploadId, { entries });
      toast({ title: "Marks uploaded successfully" });
      setUploadId(null);
      setUploadMarklist(null);
      setStudents([]);
      setEntries([]);
      if (viewId) {
        await loadViewData(viewId);
      }
    } catch (e: any) {
      toast({ title: "Upload failed", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setSubmittingMarks(false);
    }
  };

  // Load upload defaults when dialog opens
  useEffect(() => {
    if (uploadId !== null) {
      loadUploadDefaults(uploadId);
    }
  }, [uploadId]);

  // Handle marklist creation
  const handleMarklistCreated = async (id: number) => {
    toast({ title: "Marklist created successfully" });
    setActiveTab("list");
    setViewId(Number(id));
    await loadMarklists();
  };

  // Compact Marklist details display component
  const MarklistDetailsCard = ({ marklist }: { marklist: Marklist }) => (
    <Card className="bg-blue-50 border-blue-200">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-blue-900 text-base">
          <BookOpen className="h-4 w-4" />
          Marklist Information
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Main Information Grid - Compact */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <FileText className="h-3 w-3" />
              Subject
            </div>
            <div className="font-semibold text-blue-900 text-sm">{marklist.subject_name || "N/A"}</div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <Award className="h-3 w-3" />
              Evaluation
            </div>
            <div className="font-semibold text-blue-900 text-sm">
              {marklist.evaluation_type_details?.name || marklist.evaluation_type || "N/A"}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <Users className="h-3 w-3" />
              Class
            </div>
            <div className="font-semibold text-blue-900 text-sm">
              {marklist.class_details?.name || marklist.class_id || "N/A"}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <Users className="h-3 w-3" />
              Section
            </div>
            <div className="font-semibold text-blue-900 text-sm">
              {marklist.section_details?.name || marklist.section_id || "N/A"}
            </div>
          </div>
        </div>

        {/* Secondary Information - Single Row */}
        <div className="grid grid-cols-3 gap-3 pt-1 border-t border-blue-200">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <Calendar className="h-3 w-3" />
              Academic Year
            </div>
            <div className="font-medium text-blue-900 text-xs">
              {marklist.academic_year_details?.year || marklist.academic_year || "Current"}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <CheckCircle className="h-3 w-3" />
              Status
            </div>
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${marklist.is_approved ? 'bg-green-500' : 'bg-yellow-500'}`} />
              <span className={`font-medium text-xs ${marklist.is_approved ? 'text-green-700' : 'text-yellow-700'}`}>
                {marklist.is_approved ? "Approved" : "Pending"}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium">
              <Calendar className="h-3 w-3" />
              Created
            </div>
            <div className="font-medium text-blue-900 text-xs">
              {new Date(marklist.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Evaluation Description - Only if exists */}
        {marklist.evaluation_type_details?.description && (
          <div className="pt-1 border-t border-blue-200">
            <div className="flex items-center gap-1 text-xs text-blue-700 font-medium mb-1">
              <FileText className="h-3 w-3" />
              Evaluation Description
            </div>
            <div className="text-xs text-blue-800 bg-blue-100 px-2 py-1 rounded">
              {marklist.evaluation_type_details.description}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Marklists Management</h1>
          <p className="text-gray-600 mt-1">Manage academic marklists, create evaluations, and upload student marks</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ViewMode)} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Marklists
          </TabsTrigger>
          {!hideCreate && (
            <TabsTrigger value="create" className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create
            </TabsTrigger>
          )}
        </TabsList>

        {/* List Tab Content - Remains the same */}
        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center justify-between">
                <span>All Marklists</span>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={loadMarklists}
                    variant="outline"
                    size="sm"
                    disabled={loadingMarklists}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw className={`h-4 w-4 ${loadingMarklists ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  {!hideCreate && (
                    <Button
                      onClick={() => setActiveTab("create")}
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Create Marklist
                    </Button>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by subject, class, section, evaluation..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {query && (
                  <Button variant="outline" onClick={() => setQuery("")}>
                    Clear
                  </Button>
                )}
              </div>

              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="font-semibold">Subject</TableHead>
                      <TableHead className="font-semibold">Evaluation</TableHead>
                      <TableHead className="font-semibold">Class</TableHead>
                      <TableHead className="font-semibold">Section</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingMarklists ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          <div className="flex items-center justify-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                            <span className="text-gray-600">Loading marklists...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredMarklists.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          {query ? "No marklists match your search criteria" : "No marklists found"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredMarklists.map((m) => (
                        <TableRow key={m.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium">{m.subject_name}</TableCell>
                          <TableCell>{m.evaluation_type_details?.name ?? m.evaluation_type}</TableCell>
                          <TableCell>{m.class_details?.name ?? m.class_id}</TableCell>
                          <TableCell>{m.section_details?.name ?? m.section_id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${m.is_approved ? 'bg-green-500' : 'bg-yellow-500'}`} />
                              <span className={m.is_approved ? 'text-green-700' : 'text-yellow-700'}>
                                {m.is_approved ? "Approved" : "Pending"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setViewId(Number(m.id))}
                                className="flex items-center gap-1"
                              >
                                <Eye className="h-3 w-3" />
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setUploadId(Number(m.id))}
                                className="flex items-center gap-1"
                              >
                                <Upload className="h-3 w-3" />
                                Upload
                              </Button>
                              {!m.is_approved && isAdmin && (
                                <Button
                                  size="sm"
                                  onClick={() => approveFromList(Number(m.id))}
                                  disabled={approvingId === Number(m.id)}
                                  className="flex items-center gap-1"
                                >
                                  {approvingId === Number(m.id) ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-3 w-3" />
                                  )}
                                  {approvingId === Number(m.id) ? "Approving..." : "Approve"}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Create Tab Content - Remains the same */}
        {!hideCreate && (
          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create Marklist
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isAdmin ? (
                  <MarklistForm onCreated={handleMarklistCreated} />
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Eye className="h-8 w-8" />
                      <p>Only administrators can create marklists.</p>
                      <p className="text-sm">Please contact your system administrator.</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* View Dialog - Remains the same */}
      <Dialog open={viewId !== null} onOpenChange={(open) => !open && setViewId(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Marklist Details
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {viewLoadingMarklist ? (
              <div className="flex items-center justify-center py-8">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                  <span className="text-gray-600">Loading marklist details...</span>
                </div>
              </div>
            ) : viewMarklist ? (
              <>
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-sm text-muted-foreground">Subject</div>
                    <div className="font-medium text-lg">{viewMarklist.subject_name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Evaluation</div>
                    <div className="font-medium text-lg">{viewMarklist.evaluation_type_details?.name ?? viewMarklist.evaluation_type}</div>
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
                    <div className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${viewMarklist.is_approved ? 'bg-green-500' : 'bg-yellow-500'}`} />
                        <span className={viewMarklist.is_approved ? 'text-green-700' : 'text-yellow-700'}>
                          {viewMarklist.is_approved ? "Approved" : "Pending Approval"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => { if (viewId) setUploadId(viewId); }}
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Marks
                  </Button>
                  {!viewMarklist.is_approved && isAdmin && (
                    <Button
                      onClick={approveInView}
                      disabled={approvingView}
                      className="flex items-center gap-2"
                    >
                      {approvingView ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle className="h-4 w-4" />
                      )}
                      {approvingView ? "Approving..." : "Approve Marklist"}
                    </Button>
                  )}
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-semibold text-lg mb-3">Student Marks</h3>
                  {viewLoadingMarks ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                        <span className="text-gray-600">Loading marks data...</span>
                      </div>
                    </div>
                  ) : viewMarks.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground border rounded-lg">
                      <Upload className="h-8 w-8 mx-auto mb-2" />
                      <p>No marks uploaded yet</p>
                      <p className="text-sm">Upload marks to see student results</p>
                    </div>
                  ) : (
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader className="bg-gray-50">
                          <TableRow>
                            <TableHead className="font-semibold">Student Name</TableHead>
                            <TableHead className="font-semibold">Roll Number</TableHead>
                            <TableHead className="font-semibold">Marks Obtained</TableHead>
                            <TableHead className="font-semibold">Remarks</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {viewMarks.map((mk) => (
                            <TableRow key={mk.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium">{mk.student_details?.full_name ?? mk.student}</TableCell>
                              <TableCell>{mk.student_details?.roll_number ?? "-"}</TableCell>
                              <TableCell className="font-semibold">{mk.marks_obtained ?? (mk as any).marks}</TableCell>
                              <TableCell>{mk.remarks || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Marklist not found or failed to load.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog - Updated with compact design */}
      <Dialog open={uploadId !== null} onOpenChange={(open) => {
        if (!open) {
          setUploadId(null);
          setUploadMarklist(null);
          setStudents([]);
          setEntries([]);
          setSelectedClassId(null);
          setSelectedSectionId(null);
          setSections([]);
        }
      }}>
        <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pb-4">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Upload className="h-5 w-5 text-blue-600" />
              Upload Student Marks
            </DialogTitle>
            <DialogDescription className="text-sm">
              Select class and section to load students, then enter marks and remarks for each student
            </DialogDescription>
          </DialogHeader>

          {uploadId !== null && (
            <div className="space-y-4">
              {/* Initial loading state */}
              {loadingUploadDefaults && (
                <div className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                    <span className="text-gray-600">Loading marklist data...</span>
                  </div>
                </div>
              )}

              {/* Marklist Details and Upload Form */}
              {!loadingUploadDefaults && uploadMarklist && (
                <>
                  {/* Compact Marklist Information */}
                  <MarklistDetailsCard marklist={uploadMarklist} />

                  {/* Student Selection and Marks Entry Section */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <Users className="h-4 w-4 text-green-600" />
                        Student Marks Entry
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Compact Class and Section Filters */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 bg-gray-50 rounded-md">
                        <div>
                          <div className="text-xs text-gray-700 mb-1 font-medium">Class</div>
                          <Select
                            value={selectedClassId ? String(selectedClassId) : undefined}
                            onValueChange={onSelectClass}
                            disabled={loadingClasses}
                          >
                            <SelectTrigger className="w-full h-9">
                              {loadingClasses ? (
                                <div className="flex items-center gap-2">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span className="text-xs">Loading classes...</span>
                                </div>
                              ) : (
                                <SelectValue placeholder="Select class" />
                              )}
                            </SelectTrigger>
                            <SelectContent>
                              {classes.map((c) => (
                                <SelectItem key={c.id} value={String(c.id)}>{c.name ?? c.id}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <div className="text-xs text-gray-700 mb-1 font-medium">Section</div>
                          <Select
                            value={selectedSectionId ? String(selectedSectionId) : undefined}
                            onValueChange={onSelectSection}
                            disabled={loadingSections || !selectedClassId}
                          >
                            <SelectTrigger className="w-full h-9">
                              {loadingSections ? (
                                <div className="flex items-center gap-2">
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                  <span className="text-xs">Loading sections...</span>
                                </div>
                              ) : (
                                <SelectValue placeholder="Select section" />
                              )}
                            </SelectTrigger>
                            <SelectContent>
                              {sections.map((s) => (
                                <SelectItem key={s.id} value={String(s.id)}>{s.name ?? s.id}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-end">
                          <Button
                            variant="outline"
                            onClick={() => {
                              if (selectedClassId && selectedSectionId) {
                                loadStudentsByFilter(selectedClassId, selectedSectionId);
                              }
                            }}
                            disabled={!selectedClassId || !selectedSectionId || loadingStudents}
                            className="flex items-center gap-2 w-full h-9"
                            size="sm"
                          >
                            {loadingStudents ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3 w-3" />
                            )}
                            {loadingStudents ? "Loading..." : "Load Students"}
                          </Button>
                        </div>
                      </div>

                      {/* Student Marks Table */}
                      <div className="border rounded-lg overflow-hidden">
                        <div className="bg-gray-50 px-4 py-2 border-b">
                          <h3 className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                            <Users className="h-3 w-3" />
                            Students List ({students.length} students)
                          </h3>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                          <Table>
                            <TableHeader className="bg-gray-100 sticky top-0">
                              <TableRow>
                                <TableHead className="font-bold text-gray-800 w-8 text-xs">#</TableHead>
                                <TableHead className="font-bold text-gray-800 text-xs">Student Name</TableHead>
                                <TableHead className="font-bold text-gray-800 text-xs">Roll Number</TableHead>
                                <TableHead className="font-bold text-gray-800 text-xs text-center">Marks</TableHead>
                                <TableHead className="font-bold text-gray-800 text-xs">Remarks</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {loadingStudents ? (
                                <TableRow>
                                  <TableCell colSpan={5} className="text-center py-6">
                                    <div className="flex items-center justify-center gap-2">
                                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                                      <span className="text-gray-600 text-sm">Loading students...</span>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ) : students.length === 0 ? (
                                <TableRow>
                                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground text-sm">
                                    {selectedClassId && selectedSectionId
                                      ? "No students found"
                                      : "Select class and section"
                                    }
                                  </TableCell>
                                </TableRow>
                              ) : (
                                students.map((s, index) => {
                                  const entry = entries.find((e) => e.student === Number(s.id));
                                  return (
                                    <TableRow key={s.id} className="hover:bg-gray-50">
                                      <TableCell className="font-medium text-gray-600 text-xs">{index + 1}</TableCell>
                                      <TableCell className="font-semibold text-gray-900 text-sm">{s.full_name}</TableCell>
                                      <TableCell className="text-gray-700 text-sm">{s.roll_number ?? "-"}</TableCell>
                                      <TableCell className="text-center">
                                        <Input
                                          type="number"
                                          min={0}
                                          className="w-20 mx-auto text-center text-sm h-8"
                                          value={entry?.marks_obtained ?? 0}
                                          onChange={(e) => updateEntry(Number(s.id), "marks_obtained", Number(e.target.value))}
                                          disabled={submittingMarks}
                                        />
                                      </TableCell>
                                      <TableCell>
                                        <Input
                                          placeholder="Remarks"
                                          value={entry?.remarks ?? ""}
                                          onChange={(e) => updateEntry(Number(s.id), "remarks", e.target.value)}
                                          disabled={submittingMarks}
                                          className="text-sm h-8"
                                        />
                                      </TableCell>
                                    </TableRow>
                                  );
                                })
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>

                      {/* Compact Action Buttons */}
                      <div className="flex justify-between items-center pt-3">
                        <div className="text-xs text-gray-600">
                          {students.length > 0 && (
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                              <span>
                                Ready for <strong>{students.length}</strong> student{students.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setUploadId(null)}
                            disabled={submittingMarks}
                            size="sm"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={submitBulkMarks}
                            disabled={submittingMarks || entries.length === 0 || loadingStudents || students.length === 0}
                            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            {submittingMarks ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Upload className="h-4 w-4" />
                            )}
                            {submittingMarks ? "Uploading..." : `Upload (${students.length})`}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}