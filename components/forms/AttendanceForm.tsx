"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { attendanceSchema, type AttendanceData } from "@/lib/validations"
import { studentsApi, teachersApi, attendanceApi, classesApi } from "@/lib/api"
import { useStore } from "@/store/useStore"
import type { Student, Teacher } from "@/types"
import { Plus } from "lucide-react"
import toast from "react-hot-toast"

interface AttendanceEntry {
  id: string
  name: string
  rollNumber?: string
  phoneNumber?: string
  status: "full_day" | "half_day"
}

export default function AttendanceForm() {
  const { classes, sections, setClasses, setSections } = useStore()
  const [attendanceType, setAttendanceType] = useState<"student" | "teacher">("student")
  const [showForm, setShowForm] = useState(false)
  const [students, setStudents] = useState<Student[]>([])
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [attendanceEntries, setAttendanceEntries] = useState<AttendanceEntry[]>([])
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AttendanceData>({
    resolver: zodResolver(attendanceSchema),
  })

  const watchedClass = watch("class")
  const watchedDate = watch("date")

  useEffect(() => {
    loadClasses()
    loadTeachers()
  }, [])

  useEffect(() => {
    if (watchedClass) {
      loadSections(watchedClass)
      loadStudents(watchedClass)
    }
  }, [watchedClass])

  const loadClasses = async () => {
    try {
      const response = await classesApi.getClasses()
      setClasses(response.results || response)
    } catch (error) {
      console.error("Error loading classes:", error)
      toast.error("Failed to load classes")
    }
  }

  const loadSections = async (classId: string) => {
    try {
      const response = await classesApi.getSections(classId)
      setSections(response.results || response)
    } catch (error) {
      console.error("Error loading sections:", error)
      toast.error("Failed to load sections")
    }
  }

  const loadStudents = async (classId?: string, sectionId?: string) => {
    try {
      const response = await studentsApi.getAll({ class_id: classId, section_id: sectionId })
      setStudents(response.results || response)
    } catch (error) {
      console.error("Error loading students:", error)
      toast.error("Failed to load students")
    }
  }

  const loadTeachers = async () => {
    try {
      const response = await teachersApi.getAll()
      setTeachers(response.results || response)
    } catch (error) {
      console.error("Error loading teachers:", error)
      toast.error("Failed to load teachers")
    }
  }

  const handleInitialSubmit = () => {
    setShowForm(true)
    setAttendanceEntries([])
  }

  const onSubmitAttendanceForm = async (data: AttendanceData) => {
    if (attendanceType === "student") {
      // Load students for the selected class and section
      const filteredStudents = students.filter((student) => {
        const studentClass = classes.find((c) => c.name === student.class)
        const studentSection = sections.find((s) => s.name === student.section)
        return studentClass?.id.toString() === data.class && studentSection?.id.toString() === data.section
      })

      const entries: AttendanceEntry[] = filteredStudents.map((student) => ({
        id: student.id.toString(),
        name: student.name,
        rollNumber: student.rollNumber,
        status: "full_day",
      }))

      setAttendanceEntries(entries)
    } else {
      // Load selected teacher
      const selectedTeacher = teachers.find((t) => t.id.toString() === data.teacherId)
      if (selectedTeacher) {
        const entries: AttendanceEntry[] = [
          {
            id: selectedTeacher.id.toString(),
            name: selectedTeacher.full_name,
            phoneNumber: selectedTeacher.phone_number,
            status: "full_day",
          },
        ]
        setAttendanceEntries(entries)
      }
    }
  }

  const handleStatusChange = (entryId: string, status: "full_day" | "half_day") => {
    setAttendanceEntries((prev) => prev.map((entry) => (entry.id === entryId ? { ...entry, status } : entry)))
  }

  const handleAddRow = () => {
    // Add a new empty row for manual entry
    const newEntry: AttendanceEntry = {
      id: `manual-${Date.now()}`,
      name: "",
      rollNumber: attendanceType === "student" ? "" : undefined,
      phoneNumber: attendanceType === "teacher" ? "" : undefined,
      status: "full_day",
    }
    setAttendanceEntries((prev) => [...prev, newEntry])
  }

  const handleFinalSubmit = async () => {
    if (!watchedDate || attendanceEntries.length === 0) {
      toast.error("Please select date and add attendance entries")
      return
    }

    setLoading(true)
    try {
      const attendanceData = {
        date: watchedDate,
        attendance_data: attendanceEntries.map((entry) => ({
          user_id: entry.id,
          status: entry.status,
          remarks: "",
        })),
      }

      await attendanceApi.markBulk(attendanceData)
      toast.success("Attendance marked successfully!")

      // Reset form
      setShowForm(false)
      setAttendanceEntries([])
      reset()
    } catch (error: any) {
      console.error("Error marking attendance:", error)
      toast.error(error.response?.data?.message || "Failed to mark attendance")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Attendance Management</CardTitle>
        </CardHeader>
        <CardContent>
          {!showForm ? (
            <div className="space-y-4">
              <div className="space-y-3">
                <Label>Select Attendance Type</Label>
                <RadioGroup
                  value={attendanceType}
                  onValueChange={(value: "student" | "teacher") => setAttendanceType(value)}
                  className="flex gap-6"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="student" id="student" />
                    <Label htmlFor="student">Student</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="teacher" id="teacher" />
                    <Label htmlFor="teacher">Teacher</Label>
                  </div>
                </RadioGroup>
              </div>

              <Button onClick={handleInitialSubmit} className="w-full">
                Submit
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmitAttendanceForm)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input id="date" type="date" {...register("date")} />
                  {errors.date && <p className="text-sm text-red-600">{errors.date.message}</p>}
                </div>

                {attendanceType === "student" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="class">Class *</Label>
                      <Select onValueChange={(value) => setValue("class", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select class" />
                        </SelectTrigger>
                        <SelectContent>
                          {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id.toString()}>
                              {cls.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {errors.class && <p className="text-sm text-red-600">{errors.class.message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="section">Section *</Label>
                      <Select onValueChange={(value) => setValue("section", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select section" />
                        </SelectTrigger>
                        <SelectContent>
                          {sections
                            .filter((section) => section.class_id.toString() === watchedClass)
                            .map((section) => (
                              <SelectItem key={section.id} value={section.id.toString()}>
                                {section.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {errors.section && <p className="text-sm text-red-600">{errors.section.message}</p>}
                    </div>
                  </>
                )}

                {attendanceType === "teacher" && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="teacherName">Teacher Name *</Label>
                      <Select onValueChange={(value) => setValue("teacherId", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select teacher" />
                        </SelectTrigger>
                        <SelectContent>
                          {teachers.map((teacher) => (
                            <SelectItem key={teacher.id} value={teacher.id.toString()}>
                              {teacher.full_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="teacherPhone">Teacher Phone Number</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select phone" />
                        </SelectTrigger>
                        <SelectContent>
                          {teachers.map((teacher) => (
                            <SelectItem key={teacher.id} value={teacher.phone_number}>
                              {teacher.phone_number}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}

                <div className="flex items-end">
                  <Button type="submit" className="w-full">
                    Submit
                  </Button>
                </div>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Attendance Table */}
      {attendanceEntries.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mark Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {attendanceType === "student" && (
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Roll Number</th>
                    )}
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                      {attendanceType === "student" ? "Student Name" : "Teacher Name"}
                    </th>
                    {attendanceType === "teacher" && (
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Phone Number</th>
                    )}
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Attendance</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceEntries.map((entry) => (
                    <tr key={entry.id}>
                      {attendanceType === "student" && (
                        <td className="px-4 py-2 text-sm text-gray-900">{entry.rollNumber}</td>
                      )}
                      <td className="px-4 py-2 text-sm text-gray-900">{entry.name}</td>
                      {attendanceType === "teacher" && (
                        <td className="px-4 py-2 text-sm text-gray-900">{entry.phoneNumber}</td>
                      )}
                      <td className="px-4 py-2">
                        <Select
                          value={entry.status}
                          onValueChange={(value: "full_day" | "half_day") => handleStatusChange(entry.id, value)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="full_day">Full Day</SelectItem>
                            <SelectItem value="half_day">Half Day Leave</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex gap-4 mt-6">
              <Button variant="outline" onClick={handleAddRow} className="flex items-center gap-2 bg-transparent">
                <Plus className="h-4 w-4" />
                Add Row
              </Button>
              <Button onClick={handleFinalSubmit} disabled={loading} className="flex-1">
                {loading ? "Submitting..." : "Final Submit"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
