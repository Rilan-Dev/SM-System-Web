"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { examsApi, classesApi, studentsApi, academicsApi } from "@/lib/api";
import type { EvaluationType, Class, Section, Student, Marklist, StudentMark, AcademicYear } from "@/types";
import { Download, BarChart3, Users, Award, TrendingUp, FilterX } from "lucide-react";

interface ExamGroup {
  evaluationType: EvaluationType;
  marklists: Marklist[];
  totalStudents: number;
  averagePercentage: number;
  topPerformer?: StudentMark;
}

interface StudentPerformance {
  student: Student;
  totalMarks: number;
  percentage: number;
  grade: string;
  performanceLabel: string;
  subjectMarks: { subject: string; marks: number; maxMarks: number; percentage: number }[];
}

// Cache for API data
let cachedData = {
  academicYears: [] as AcademicYear[],
  evaluationTypes: [] as EvaluationType[],
  classes: [] as Class[],
  allStudents: [] as Student[],
  allMarklists: [] as Marklist[],
  allStudentMarks: [] as StudentMark[],
};

export default function ExamResultsAnalytics() {
  const { toast } = useToast();

  // Filters
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>(cachedData.academicYears);
  const [evaluationTypes, setEvaluationTypes] = useState<EvaluationType[]>(cachedData.evaluationTypes);
  const [classes, setClasses] = useState<Class[]>(cachedData.classes);
  const [sections, setSections] = useState<Section[]>([]);
  const [students, setStudents] = useState<Student[]>(cachedData.allStudents);

  const [academicYearId, setAcademicYearId] = useState<number | "all">("all");
  const [evaluationTypeId, setEvaluationTypeId] = useState<number | "all">("all");
  const [classId, setClassId] = useState<number | "all">("all");
  const [sectionId, setSectionId] = useState<number | "all">("all");
  const [studentId, setStudentId] = useState<number | "all">("all");

  // Data - using cached data initially
  const [marklists, setMarklists] = useState<Marklist[]>(cachedData.allMarklists);
  const [studentMarks, setStudentMarks] = useState<StudentMark[]>(cachedData.allStudentMarks);
  const [allStudents, setAllStudents] = useState<Student[]>(cachedData.allStudents);

  const [loading, setLoading] = useState({
    filters: false,
    data: false,
    initialLoad: true,
  });

  // Load all initial data once
  useEffect(() => {
    const loadAllData = async () => {
      if (cachedData.academicYears.length > 0 && cachedData.classes.length > 0) {
        setLoading(prev => ({ ...prev, initialLoad: false }));
        return;
      }

      setLoading(prev => ({ ...prev, filters: true, data: true }));
      try {
        const [yearsRes, evalTypesRes, classesRes, studentsRes] = await Promise.all([
          academicsApi.getAllAcademicYears(),
          examsApi.getEvaluationTypes(),
          classesApi.getAll(),
          studentsApi.getAll()
        ]);

        const academicYearsData = yearsRes.data?.results || yearsRes.data || [];
        const evaluationTypesData = evalTypesRes.data?.results || evalTypesRes.data || [];
        const classesData = classesRes.data || [];
        const studentsData = studentsRes.data || [];

        // Update cache
        cachedData = {
          ...cachedData,
          academicYears: academicYearsData,
          evaluationTypes: evaluationTypesData,
          classes: classesData,
          allStudents: studentsData,
        };

        setAcademicYears(academicYearsData);
        setEvaluationTypes(evaluationTypesData);
        setClasses(classesData);
        setAllStudents(studentsData);
        setStudents(studentsData);

        // Set active academic year by default
        const activeYear = academicYearsData.find((year: AcademicYear) => year.is_active);
        if (activeYear) {
          setAcademicYearId(activeYear.id);
        }

        // Load all marklists and marks for the active year
        if (activeYear) {
          await loadAllMarklistsAndMarks(activeYear.id);
        }

      } catch (error: any) {
        toast({
          title: "Failed to load data",
          description: error?.message || "Unknown error",
          variant: "destructive"
        });
      } finally {
        setLoading(prev => ({ ...prev, filters: false, data: false, initialLoad: false }));
      }
    };

    loadAllData();
  }, [toast]);

  // Load all marklists and marks for an academic year
  const loadAllMarklistsAndMarks = async (yearId: number) => {
    try {
      // Load all marklists for the academic year
      const marklistsRes = await examsApi.getMarklists({ academic_year: yearId });
      const marklistsData = marklistsRes.data?.results || marklistsRes.data || [];

      cachedData.allMarklists = marklistsData;
      setMarklists(marklistsData);

      // Load all student marks for these marklists
      const allMarks: StudentMark[] = [];
      for (const marklist of marklistsData) {
        try {
          const marksRes = await examsApi.getMarklistStudents(marklist.id);
          const marksData = marksRes.data?.results || marksRes.data || [];
          allMarks.push(...marksData);
        } catch (error) {
          console.warn(`Failed to load marks for marklist ${marklist.id}`);
        }
      }

      cachedData.allStudentMarks = allMarks;
      setStudentMarks(allMarks);

    } catch (error: any) {
      toast({
        title: "Failed to load exam data",
        description: error?.message || "Unknown error",
        variant: "destructive"
      });
    }
  };

  // Load sections when class changes
  useEffect(() => {
    const loadSections = async () => {
      if (classId === "all") {
        setSections([]);
        return;
      }
      try {
        const res = await classesApi.getSections(classId);
        setSections(res.data || []);
      } catch (error: any) {
        toast({
          title: "Failed to load sections",
          description: error?.message || "Unknown error",
          variant: "destructive"
        });
      }
    };

    loadSections();
  }, [classId, toast]);

  // Filter data based on current selections
  const filteredData = useMemo(() => {
    let filteredMarklists = [...cachedData.allMarklists];
    let filteredStudentMarks = [...cachedData.allStudentMarks];
    let filteredStudents = [...cachedData.allStudents];

    // Filter by academic year
    if (academicYearId !== "all") {
      filteredMarklists = filteredMarklists.filter(ml => ml.academic_year === academicYearId);
      // Since marks are linked to marklists, we need to filter marks based on filtered marklists
      const validMarklistIds = new Set(filteredMarklists.map(ml => ml.id));
      filteredStudentMarks = filteredStudentMarks.filter(mark => validMarklistIds.has(mark.marklist));
    }

    // Filter by evaluation type
    if (evaluationTypeId !== "all") {
      filteredMarklists = filteredMarklists.filter(ml => ml.evaluation_type === evaluationTypeId);
      const validMarklistIds = new Set(filteredMarklists.map(ml => ml.id));
      filteredStudentMarks = filteredStudentMarks.filter(mark => validMarklistIds.has(mark.marklist));
    }

    // Filter by class
    if (classId !== "all") {
      filteredMarklists = filteredMarklists.filter(ml => ml.class_id === classId);
      filteredStudents = filteredStudents.filter(student => student.class_id === classId);
      const validMarklistIds = new Set(filteredMarklists.map(ml => ml.id));
      filteredStudentMarks = filteredStudentMarks.filter(mark => validMarklistIds.has(mark.marklist));
    }

    // Filter by section
    if (sectionId !== "all") {
      filteredMarklists = filteredMarklists.filter(ml => ml.section_id === sectionId);
      filteredStudents = filteredStudents.filter(student => student.section_id === sectionId);
      const validMarklistIds = new Set(filteredMarklists.map(ml => ml.id));
      filteredStudentMarks = filteredStudentMarks.filter(mark => validMarklistIds.has(mark.marklist));
    }

    // Filter by student
    if (studentId !== "all") {
      filteredStudentMarks = filteredStudentMarks.filter(mark => mark.student === studentId);
      filteredStudents = filteredStudents.filter(student => student.id === studentId);
    }

    return {
      marklists: filteredMarklists,
      studentMarks: filteredStudentMarks,
      students: filteredStudents,
    };
  }, [academicYearId, evaluationTypeId, classId, sectionId, studentId]);

  // Update local state when filters change
  useEffect(() => {
    setMarklists(filteredData.marklists);
    setStudentMarks(filteredData.studentMarks);
    setStudents(filteredData.students);
    setAllStudents(filteredData.students);
  }, [filteredData]);

  // Handle academic year change - reload all data for that year
  const handleAcademicYearChange = async (value: string) => {
    const newYearId = value === "all" ? "all" : parseInt(value);
    setAcademicYearId(newYearId);

    if (newYearId !== "all") {
      setLoading(prev => ({ ...prev, data: true }));
      try {
        await loadAllMarklistsAndMarks(newYearId);
      } finally {
        setLoading(prev => ({ ...prev, data: false }));
      }
    } else {
      // Reset other filters when showing all data
      setEvaluationTypeId("all");
      setClassId("all");
      setSectionId("all");
      setStudentId("all");
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setAcademicYearId("all");
    setEvaluationTypeId("all");
    setClassId("all");
    setSectionId("all");
    setStudentId("all");
  };

  // Group exams by evaluation type
  const examGroups = useMemo((): ExamGroup[] => {
    const groupsMap = new Map<number, ExamGroup>();

    marklists.forEach(marklist => {
      const evalType = marklist.evaluation_type_details;
      if (!evalType) return;

      if (!groupsMap.has(evalType.id)) {
        groupsMap.set(evalType.id, {
          evaluationType: evalType,
          marklists: [],
          totalStudents: 0,
          averagePercentage: 0
        });
      }

      const group = groupsMap.get(evalType.id)!;
      group.marklists.push(marklist);
    });

    // Calculate statistics for each group
    return Array.from(groupsMap.values()).map(group => {
      const groupMarks = studentMarks.filter(mark =>
        group.marklists.some(ml => ml.id === mark.marklist)
      );

      const studentIds = new Set(groupMarks.map(mark => mark.student));
      group.totalStudents = studentIds.size;

      // Calculate average percentage
      if (groupMarks.length > 0) {
        const totalPercentage = groupMarks.reduce((sum, mark) => {
          return sum + (Number(mark.marks_obtained) / 100) * 100;
        }, 0);
        group.averagePercentage = totalPercentage / groupMarks.length;
      }

      // Find top performer
      const studentTotals = new Map<number, number>();
      groupMarks.forEach(mark => {
        const current = studentTotals.get(mark.student) || 0;
        studentTotals.set(mark.student, current + Number(mark.marks_obtained));
      });

      let topStudentId: number | null = null;
      let topScore = -1;
      studentTotals.forEach((total, studentId) => {
        if (total > topScore) {
          topScore = total;
          topStudentId = studentId;
        }
      });

      if (topStudentId) {
        group.topPerformer = groupMarks.find(mark => mark.student === topStudentId);
      }

      return group;
    });
  }, [marklists, studentMarks]);

  // Calculate student performances
  const studentPerformances = useMemo((): StudentPerformance[] => {
    if (!allStudents.length || !studentMarks.length) return [];

    return allStudents.map(student => {
      const studentMarksData = studentMarks.filter(mark => mark.student === student.id);

      const subjectMarks = studentMarksData.map(mark => {
        const marks = Number(mark.marks_obtained);
        const maxMarks = 100;
        const percentage = (marks / maxMarks) * 100;

        return {
          subject: mark.marklist_details?.subject_name || 'Unknown',
          marks,
          maxMarks,
          percentage
        };
      });

      const totalMarks = subjectMarks.reduce((sum, subj) => sum + subj.marks, 0);
      const totalMaxMarks = subjectMarks.reduce((sum, subj) => sum + subj.maxMarks, 0);
      const percentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;

      const grade = getGrade(percentage);
      const performanceLabel = getPerformanceLabel(percentage);

      return {
        student,
        totalMarks,
        percentage,
        grade,
        performanceLabel,
        subjectMarks
      };
    });
  }, [allStudents, studentMarks]);

  // Get performance for selected student
  const selectedStudentPerformance = useMemo(() => {
    if (studentId === "all") return null;
    return studentPerformances.find(sp => sp.student.id === studentId);
  }, [studentPerformances, studentId]);

  // Class overall statistics
  const classStatistics = useMemo(() => {
    if (studentPerformances.length === 0) return null;

    const totalStudents = studentPerformances.length;
    const averagePercentage = studentPerformances.reduce((sum, sp) => sum + sp.percentage, 0) / totalStudents;
    const passedStudents = studentPerformances.filter(sp => sp.percentage >= 40).length;
    const passPercentage = (passedStudents / totalStudents) * 100;

    // Find top 3 students
    const topStudents = [...studentPerformances]
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 3);

    return {
      totalStudents,
      averagePercentage,
      passedStudents,
      passPercentage,
      topStudents
    };
  }, [studentPerformances]);

  // Helper functions
  function getGrade(percentage: number): string {
    if (percentage >= 85) return "A+";
    if (percentage >= 75) return "A";
    if (percentage >= 65) return "B";
    if (percentage >= 55) return "C";
    if (percentage >= 40) return "D";
    return "E";
  }

  function getPerformanceLabel(percentage: number): string {
    if (percentage >= 85) return "Excellent";
    if (percentage >= 75) return "Very Good";
    if (percentage >= 65) return "Good";
    if (percentage >= 55) return "Average";
    if (percentage >= 40) return "Below Average";
    return "Poor";
  }

  function getGradeColor(grade: string): string {
    switch (grade) {
      case "A+": return "bg-green-100 text-green-800";
      case "A": return "bg-green-50 text-green-700";
      case "B": return "bg-blue-100 text-blue-800";
      case "C": return "bg-yellow-100 text-yellow-800";
      case "D": return "bg-orange-100 text-orange-800";
      default: return "bg-red-100 text-red-800";
    }
  }

  const exportToCSV = () => {
    if (!studentPerformances.length) return;

    const headers = ["Roll No", "Student Name", ...examGroups.flatMap(group =>
      group.marklists.map(ml => ml.subject_name)
    ), "Total Marks", "Percentage", "Grade", "Performance"];

    const rows = studentPerformances.map(sp => {
      const subjectScores = examGroups.flatMap(group =>
        group.marklists.map(ml => {
          const mark = sp.subjectMarks.find(sm => sm.subject === ml.subject_name);
          return mark ? mark.marks.toString() : "N/A";
        })
      );

      return [
        sp.student.roll_number,
        sp.student.full_name,
        ...subjectScores,
        sp.totalMarks.toFixed(2),
        sp.percentage.toFixed(2) + "%",
        sp.grade,
        sp.performanceLabel
      ];
    });

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `exam-results-${getFilterDescription()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getFilterDescription = () => {
    const parts = [];
    if (academicYearId !== "all") {
      const year = academicYears.find(y => y.id === academicYearId);
      parts.push(`year-${year?.year}`);
    }
    if (evaluationTypeId !== "all") {
      const evalType = evaluationTypes.find(et => et.id === evaluationTypeId);
      parts.push(`exam-${evalType?.name}`);
    }
    if (classId !== "all") {
      const cls = classes.find(c => c.id === classId);
      parts.push(`class-${cls?.name}`);
    }
    if (sectionId !== "all") {
      const section = sections.find(s => s.id === sectionId);
      parts.push(`section-${section?.name}`);
    }
    if (studentId !== "all") {
      const student = students.find(s => s.id === studentId);
      parts.push(`student-${student?.roll_number}`);
    }
    return parts.join('-') || 'all';
  };

  const hasActiveFilters = academicYearId !== "all" || evaluationTypeId !== "all" ||
    classId !== "all" || sectionId !== "all" || studentId !== "all";

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Exam Results & Analytics</CardTitle>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearAllFilters} className="flex items-center gap-2">
              <FilterX className="h-4 w-4" />
              Clear Filters
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="text-sm font-medium">Academic Year</label>
              <Select
                value={academicYearId.toString()}
                onValueChange={handleAcademicYearChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loading.filters ? "Loading..." : "All Years"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Academic Years</SelectItem>
                  {academicYears.map((year) => (
                    <SelectItem key={year.id} value={year.id.toString()}>
                      {year.year} {year.is_active && "(Active)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Exam Type</label>
              <Select
                value={evaluationTypeId.toString()}
                onValueChange={(v) => setEvaluationTypeId(v === "all" ? "all" : parseInt(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Exams" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Exam Types</SelectItem>
                  {evaluationTypes.map((et) => (
                    <SelectItem key={et.id} value={et.id.toString()}>
                      {et.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Class</label>
              <Select
                value={classId.toString()}
                onValueChange={(v) => {
                  setClassId(v === "all" ? "all" : parseInt(v));
                  setSectionId("all");
                  setStudentId("all");
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Classes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {classes.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Section</label>
              <Select
                value={sectionId.toString()}
                onValueChange={(v) => {
                  setSectionId(v === "all" ? "all" : parseInt(v));
                  setStudentId("all");
                }}
                disabled={classId === "all"}
              >
                <SelectTrigger>
                  <SelectValue placeholder={classId === "all" ? "Select Class first" : "All Sections"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {sections.map((s) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Student</label>
              <Select
                value={studentId.toString()}
                onValueChange={(v) => setStudentId(v === "all" ? "all" : parseInt(v))}
                disabled={classId === "all"}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Students" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id.toString()}>
                      {s.full_name} ({s.roll_number})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {loading.data && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              Loading exam data...
            </div>
          </CardContent>
        </Card>
      )}

      {/* Class Overview */}
      {!loading.data && classStatistics && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Performance Overview</CardTitle>
            <Button onClick={exportToCSV} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <div className="text-sm text-muted-foreground">Total Students</div>
                </div>
                <div className="text-2xl font-bold mt-2">{classStatistics.totalStudents}</div>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-600" />
                  <div className="text-sm text-muted-foreground">Average %</div>
                </div>
                <div className="text-2xl font-bold mt-2">{classStatistics.averagePercentage.toFixed(1)}%</div>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <div className="text-sm text-muted-foreground">Pass %</div>
                </div>
                <div className="text-2xl font-bold mt-2">{classStatistics.passPercentage.toFixed(1)}%</div>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-purple-600" />
                  <div className="text-sm text-muted-foreground">Passed Students</div>
                </div>
                <div className="text-2xl font-bold mt-2">{classStatistics.passedStudents}</div>
              </div>
            </div>

            {/* Top Performers */}
            {classStatistics.topStudents.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold mb-3">Top Performers</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {classStatistics.topStudents.map((student, index) => (
                    <div key={student.student.id} className="p-3 border rounded-lg flex items-center justify-between">
                      <div>
                        <div className="font-medium">{student.student.full_name}</div>
                        <div className="text-sm text-muted-foreground">Roll: {student.student.roll_number}</div>
                      </div>
                      <div className="text-right">
                        <Badge className={getGradeColor(student.grade)}>{student.grade}</Badge>
                        <div className="text-sm font-semibold">{student.percentage.toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Exam Groups */}
      {!loading.data && examGroups.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Exam Groups & Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {examGroups.map((group) => (
                <div key={group.evaluationType.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg">{group.evaluationType.name}</h3>
                    <div className="flex items-center gap-4 text-sm">
                      <span>Students: {group.totalStudents}</span>
                      <span>Avg: {group.averagePercentage.toFixed(1)}%</span>
                      {group.topPerformer && (
                        <span className="text-green-600">
                          Top: {group.topPerformer.student_details?.full_name} ({group.topPerformer.marks_obtained})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {group.marklists.map((marklist) => (
                      <div key={marklist.id} className="p-3 border rounded-md">
                        <div className="font-medium">{marklist.subject_name}</div>
                        <div className="text-sm text-muted-foreground">
                          Class: {marklist.class_details?.name}
                          {marklist.section_details && ` - ${marklist.section_details.name}`}
                        </div>
                        <div className={`text-xs mt-1 ${marklist.is_approved ? 'text-green-600' : 'text-yellow-600'}`}>
                          {marklist.is_approved ? 'Approved' : 'Pending Approval'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Student Performance Table */}
      {!loading.data && studentPerformances.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Student Performance Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Roll No</TableHead>
                    <TableHead>Student Name</TableHead>
                    {examGroups.flatMap(group =>
                      group.marklists.map(ml => (
                        <TableHead key={ml.id}>{ml.subject_name}</TableHead>
                      ))
                    )}
                    <TableHead>Total</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Performance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {studentPerformances.map((performance) => (
                    <TableRow key={performance.student.id}>
                      <TableCell className="font-medium">{performance.student.roll_number}</TableCell>
                      <TableCell>{performance.student.full_name}</TableCell>

                      {examGroups.flatMap(group =>
                        group.marklists.map(ml => {
                          const subjectMark = performance.subjectMarks.find(sm => sm.subject === ml.subject_name);
                          return (
                            <TableCell key={ml.id}>
                              {subjectMark ? (
                                <div>
                                  <div>{subjectMark.marks}</div>
                                  <Progress
                                    value={subjectMark.percentage}
                                    className="h-2 mt-1"
                                  />
                                </div>
                              ) : (
                                <span className="text-muted-foreground">N/A</span>
                              )}
                            </TableCell>
                          );
                        })
                      )}

                      <TableCell className="font-semibold">{performance.totalMarks.toFixed(1)}</TableCell>
                      <TableCell>
                        <div className="font-semibold">{performance.percentage.toFixed(1)}%</div>
                        <Progress value={performance.percentage} className="h-2 mt-1" />
                      </TableCell>
                      <TableCell>
                        <Badge className={getGradeColor(performance.grade)}>
                          {performance.grade}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`text-sm ${performance.percentage >= 75 ? 'text-green-600' :
                          performance.percentage >= 55 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                          {performance.performanceLabel}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selected Student Detailed View */}
      {!loading.data && selectedStudentPerformance && (
        <Card>
          <CardHeader>
            <CardTitle>
              Detailed Performance - {selectedStudentPerformance.student.full_name}
              (Roll: {selectedStudentPerformance.student.roll_number})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="p-4 border rounded-lg text-center">
                <div className="text-2xl font-bold text-blue-600">{selectedStudentPerformance.totalMarks.toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">Total Marks</div>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="text-2xl font-bold text-green-600">{selectedStudentPerformance.percentage.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">Percentage</div>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="text-2xl font-bold">
                  <Badge className={getGradeColor(selectedStudentPerformance.grade)}>
                    {selectedStudentPerformance.grade}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">Grade</div>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="text-2xl font-bold">{selectedStudentPerformance.performanceLabel}</div>
                <div className="text-sm text-muted-foreground">Performance</div>
              </div>
            </div>

            <h4 className="font-semibold mb-3">Subject-wise Performance</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedStudentPerformance.subjectMarks.map((subject, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium">{subject.subject}</div>
                    <div className="text-lg font-semibold">{subject.marks}/{subject.maxMarks}</div>
                  </div>
                  <Progress value={subject.percentage} className="h-2" />
                  <div className="text-sm text-muted-foreground mt-1">{subject.percentage.toFixed(1)}%</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!loading.data && marklists.length === 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              No exam data found for the selected filters.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}