"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { classesApi, attendanceApi } from "@/lib/api";
import { toast } from "sonner";
import type { Class, Section, Student, Teacher } from "@/types";
import { Plus, Trash2, Users, GraduationCap, Loader2 } from "lucide-react";
import { set } from "date-fns";

const attendanceSchema = z.object({
  user_type: z.enum(["student", "teacher"]),
  date: z.string().min(1, "Date is required"),
  class_id: z.string().optional(),
  section_id: z.string().optional(),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

interface AttendanceRecord {
  id: number;
  name: string;
  roll_number?: string;
  phone_number?: string;
  status: "present" | "absent" | "half_day";
}

export default function AttendanceForm() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<
    AttendanceRecord[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [loadingSections, setLoadingSections] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      date: new Date().toISOString().split("T")[0],
    },
  });

  const userType = watch("user_type");
  const selectedClassId = watch("class_id");
  const selectedSectionId = watch("section_id");

  useEffect(() => {
    loadInitialData();
  }, []);

  // Load students when both class and section are selected
  useEffect(() => {
    if (userType === "student" && selectedClassId && selectedSectionId) {
      loadStudentsByFilter(
        Number.parseInt(selectedClassId),
        Number.parseInt(selectedSectionId)
      );
    } else if (userType === "student") {
      // Clear students when class or section is not selected
      setStudents([]);
      setAttendanceRecords([]);
    }
  }, [userType, selectedClassId, selectedSectionId]);

  // Load sections when class is selected
  useEffect(() => {
    if (selectedClassId) {
      loadSections(Number.parseInt(selectedClassId));
      setValue("section_id", "");
      setStudents([]);
      setAttendanceRecords([]);
    } else {
      setSections([]);
      setValue("section_id", "");
    }
  }, [selectedClassId, setValue]);

  // Load all teachers when teacher type is selected
  useEffect(() => {
    if (userType === "teacher") {
      loadAllTeachers();
    } else {
      setTeachers([]);
      setAttendanceRecords([]);
    }
  }, [userType]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      console.log("Loading classes...");
      const classesResponse = await classesApi.getAll();
      console.log("Classes response:", classesResponse.data);

      const classesData = Array.isArray(classesResponse.data)
        ? classesResponse.data
        : [];

      setClasses(classesData);
      console.log("Classes loaded:", classesData.length);
    } catch (error) {
      console.error("Error loading initial data:", error);
      toast.error("Failed to load classes");
      setClasses([]);
    } finally {
      setValue("user_type", "student");
      setLoading(false);
    }
  };

  const loadSections = async (classId: number) => {
    try {
      setLoadingSections(true);
      console.log("Loading sections for class:", classId);

      const response = await classesApi.getSections(classId);
      console.log("Sections response:", response.data);

      // Handle different response formats
      let sectionsData: Section[] = [];
      if (response.data) {
        sectionsData = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response.data)) {
        sectionsData = response.data;
      } else {
        console.warn("Unexpected sections response format:", response.data);
      }

      setSections(sectionsData);
      console.log("Sections loaded:", sectionsData.length);

      if (sectionsData.length === 0) {
        toast.info("No sections found for this class");
      } else {
        toast.success(`Found ${sectionsData.length} sections`);
      }
    } catch (error) {
      console.error("Error loading sections:", error);
      toast.error("Failed to load sections");
      setSections([]);
    } finally {
      setLoadingSections(false);
    }
  };

  const loadStudentsByFilter = async (classId: number, sectionId: number) => {
    try {
      setLoadingStudents(true);
      console.log(
        "Loading students for class:",
        classId,
        "section:",
        sectionId
      );

      const response = await attendanceApi.getStudentsByFilter(
        classId,
        sectionId
      );
      console.log("Students response:", response.data);

      const studentsData = Array.isArray(response.data.results)
        ? response.data.results
        : [];
      setStudents(studentsData);

      // Initialize attendance records for students
      const records = studentsData.map((student: Student) => ({
        id: student.user_id,
        name: student.full_name,
        roll_number: student.roll_number,
        status: "present" as const,
      }));
      setAttendanceRecords(records);

      if (studentsData.length === 0) {
        toast.info("No students found for the selected class and section");
      } else {
        toast.success(`Found ${studentsData.length} students`);
      }
    } catch (error) {
      console.error("Error loading students:", error);
      toast.error("Failed to load students");
      setStudents([]);
      setAttendanceRecords([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const loadAllTeachers = async () => {
    try {
      setLoadingTeachers(true);
      console.log("Loading all teachers...");

      const response = await attendanceApi.getAllTeachers();
      console.log("Teachers response:", response.data);

      const teachersData = Array.isArray(response.data.results)
        ? response.data.results
        : [];
      setTeachers(teachersData);

      // Initialize attendance records for teachers
      const records = teachersData.map((teacher: Teacher) => ({
        id: teacher.user_id,
        name: teacher.full_name,
        phone_number: teacher.phone_number,
        status: "present" as const,
      }));
      setAttendanceRecords(records);

      if (teachersData.length === 0) {
        toast.info("No teachers found");
      } else {
        toast.success(`Found ${teachersData.length} teachers`);
      }
    } catch (error) {
      console.error("Error loading teachers:", error);
      toast.error("Failed to load teachers");
      setTeachers([]);
      setAttendanceRecords([]);
    } finally {
      setLoadingTeachers(false);
    }
  };

  const handleStatusChange = (
    recordId: number,
    status: "present" | "absent" | "half_day"
  ) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.id === recordId ? { ...record, status } : record
      )
    );
  };

  const addNewRow = () => {
    const newRecord: AttendanceRecord = {
      id: Date.now(), // Temporary ID for new rows
      name: "",
      roll_number: userType === "student" ? "" : undefined,
      phone_number: userType === "teacher" ? "" : undefined,
      status: "present",
    };
    setAttendanceRecords((prev) => [...prev, newRecord]);
  };

  const removeRow = (recordId: number) => {
    setAttendanceRecords((prev) =>
      prev.filter((record) => record.id !== recordId)
    );
  };

  const handleNameChange = (recordId: number, name: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.id === recordId ? { ...record, name } : record
      )
    );
  };

  const handleRollNumberChange = (recordId: number, rollNumber: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.id === recordId ? { ...record, roll_number: rollNumber } : record
      )
    );
  };

  const handlePhoneChange = (recordId: number, phone: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.id === recordId ? { ...record, phone_number: phone } : record
      )
    );
  };

  const handleFinalSubmit = async () => {
    if (!userType) {
      toast.error("Please select user type");
      return;
    }

    if (attendanceRecords.length === 0) {
      toast.error("No attendance records to submit");
      return;
    }

    // Validate required fields
    const invalidRecords = attendanceRecords.filter(
      (record) => !record.name.trim()
    );
    if (invalidRecords.length > 0) {
      toast.error("Please fill in all names");
      return;
    }

    console.log("Final submit called ", attendanceRecords);
    try {
      setSubmitting(true);

      const attendanceData = attendanceRecords
        .filter(
          (record) => record.name.trim() && record.id <= Date.now() - 100000
        ) // Only include records with valid user_id
        .map((record) => ({
          user_id: record.id,
          status: record.status,
          remarks: "",
        }));

      const payload = {
        date: watch("date"),
        attendance_data: attendanceData,
        user_type: userType,
      };

      console.log("Submitting attendance:", payload);
      await attendanceApi.bulkCreate(payload);
      toast.success(
        `Attendance marked successfully for ${attendanceData.length} ${userType}(s)!`
      );

      // Reset only the attendance records, keep the form data
      if (userType === "student") {
        // Reload students to get fresh data
        if (selectedClassId && selectedSectionId) {
          await loadStudentsByFilter(
            Number.parseInt(selectedClassId),
            Number.parseInt(selectedSectionId)
          );
        }
      } else {
        // Reload teachers to get fresh data
        await loadAllTeachers();
      }

      // Reset the attendance records
      setAttendanceRecords([]);
      setStudents([]);
      setTeachers([]);
      setClasses([]);
      setSections([]);
    } catch (error: any) {
      console.error("Error marking attendance:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to mark attendance";
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const showAttendanceTable = () => {
    if (userType === "student") {
      return (
        selectedClassId &&
        selectedSectionId &&
        !loadingStudents &&
        attendanceRecords.length > 0
      );
    } else if (userType === "teacher") {
      return !loadingTeachers && attendanceRecords.length > 0;
    }
    return false;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <GraduationCap className="h-8 w-8" />
            Attendance Management
          </h1>
          <p className="text-gray-600">
            Mark attendance for students or teachers
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Attendance For {userType === "student" ? "Students" : "Teachers"}
          </CardTitle>
          {/* <CardDescription>
            Mark attendance for students or teachers
          </CardDescription> */}
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="space-y-3">
              <Label>Select Type *</Label>
              <RadioGroup
                value={watch("user_type") || ""}
                onValueChange={(value) => {
                  setValue("user_type", value as "student" | "teacher");
                  setAttendanceRecords([]);
                  // Reset class and section when changing user type
                  setValue("class_id", "");
                  setValue("section_id", "");
                  setSections([]);
                }}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="student" id="student" />
                  <Label htmlFor="student" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Student
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="teacher" id="teacher" />
                  <Label htmlFor="teacher" className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Teacher
                  </Label>
                </div>
              </RadioGroup>
              {errors.user_type && (
                <p className="text-sm text-red-600">
                  {errors.user_type.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input id="date" type="date" {...register("date")} />
              {errors.date && (
                <p className="text-sm text-red-600">{errors.date.message}</p>
              )}
            </div>

            {userType === "student" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Class *</Label>
                  <Select
                    value={watch("class_id") || ""}
                    onValueChange={(value) => setValue("class_id", value)}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          loading ? "Loading classes..." : "Select class"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id.toString()}>
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.class_id && (
                    <p className="text-sm text-red-600">
                      {errors.class_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Section *</Label>
                  <Select
                    value={watch("section_id") || ""}
                    onValueChange={(value) => setValue("section_id", value)}
                    disabled={!selectedClassId || loadingSections}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          !selectedClassId
                            ? "Select class first"
                            : loadingSections
                            ? "Loading sections..."
                            : sections.length === 0
                            ? "No sections available"
                            : "Select section"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingSections ? (
                        <div className="flex items-center justify-center py-2">
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Loading sections...
                        </div>
                      ) : sections.length === 0 ? (
                        <div className="py-2 px-3 text-sm text-gray-500">
                          No sections found for this class
                        </div>
                      ) : (
                        sections.map((section) => (
                          <SelectItem
                            key={section.id}
                            value={section.id.toString()}
                          >
                            {section.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {errors.section_id && (
                    <p className="text-sm text-red-600">
                      {errors.section_id.message}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Debug information
            {process.env.NODE_ENV === "development" && (
              <div className="mt-4 p-4 bg-gray-100 rounded-md text-sm">
                <h4 className="font-semibold mb-2">Debug Info:</h4>
                <p>Selected Class ID: {selectedClassId || "None"}</p>
                <p>Sections Count: {sections.length}</p>
                <p>Loading Sections: {loadingSections ? "Yes" : "No"}</p>
                <p>
                  Sections Data: {JSON.stringify(sections.slice(0, 2), null, 2)}
                </p>
              </div>
            )} */}
          </form>
        </CardContent>
      </Card>

      {/* Show loading states */}
      {(loadingStudents || loadingTeachers) && (
        <Card>
          <CardContent className="py-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center gap-2 text-gray-600">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading {userType === "student" ? "students" : "teachers"}...
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Attendance Table */}
      {showAttendanceTable() && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                Mark Attendance - {attendanceRecords.length} {userType}(s)
              </span>
              <div className="text-sm text-gray-600">Date: {watch("date")}</div>
            </CardTitle>
            <CardDescription>
              Select attendance status for each {userType}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {userType === "student" && (
                        <TableHead>Roll Number</TableHead>
                      )}
                      <TableHead>Name</TableHead>
                      {userType === "teacher" && <TableHead>Phone</TableHead>}
                      <TableHead>Attendance Status</TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceRecords.map((record) => (
                      <TableRow key={record.id}>
                        {userType === "student" && (
                          <TableCell>
                            {record.id > Date.now() - 100000 ? (
                              <Input
                                value={record.roll_number || ""}
                                onChange={(e) =>
                                  handleRollNumberChange(
                                    record.id,
                                    e.target.value
                                  )
                                }
                                placeholder="Roll No."
                                className="w-20"
                              />
                            ) : (
                              record.roll_number
                            )}
                          </TableCell>
                        )}
                        <TableCell>
                          {record.id > Date.now() - 100000 ? (
                            <Input
                              value={record.name}
                              onChange={(e) =>
                                handleNameChange(record.id, e.target.value)
                              }
                              placeholder="Enter name"
                              className="min-w-[150px]"
                            />
                          ) : (
                            record.name
                          )}
                        </TableCell>
                        {userType === "teacher" && (
                          <TableCell>
                            {record.id > Date.now() - 100000 ? (
                              <Input
                                value={record.phone_number || ""}
                                onChange={(e) =>
                                  handlePhoneChange(record.id, e.target.value)
                                }
                                placeholder="Phone"
                                className="w-32"
                              />
                            ) : (
                              record.phone_number
                            )}
                          </TableCell>
                        )}
                        <TableCell>
                          <Select
                            value={record.status}
                            onValueChange={(value) =>
                              handleStatusChange(
                                record.id,
                                value as "present" | "absent" | "half_day"
                              )
                            }
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="present">Present</SelectItem>
                              <SelectItem value="absent">Absent</SelectItem>
                              <SelectItem value="half_day">Half Day</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeRow(record.id)}
                            disabled={attendanceRecords.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={addNewRow}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Row
                </Button>
                <Button
                  onClick={handleFinalSubmit}
                  disabled={submitting || attendanceRecords.length === 0}
                  className="flex-1"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Submitting...
                    </>
                  ) : (
                    `Submit Attendance (${attendanceRecords.length})`
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Show empty state when no data */}
      {userType === "student" &&
        selectedClassId &&
        selectedSectionId &&
        !loadingStudents &&
        attendanceRecords.length === 0 && (
          <Card>
            <CardContent className="py-8">
              <div className="text-center text-gray-600">
                <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No students found for the selected class and section.</p>
                <p className="text-sm mt-2">
                  Try selecting a different class or section.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
