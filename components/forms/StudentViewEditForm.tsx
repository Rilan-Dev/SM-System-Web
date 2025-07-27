"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { studentRegistrationSchema, type StudentRegistrationData } from "@/lib/validations"
import { studentsApi, classesApi } from "@/lib/api"
import { useStore } from "@/store/useStore"
import type { Student } from "@/types"
import { Eye, Edit, Plus, Filter } from "lucide-react"
import { toast } from "sonner"
import { StudentRegistrationForm } from "./StudentRegistrationForm"

interface StudentViewEditFormProps {
  onStudentUpdate?: () => void
}

export default function StudentViewEditForm({ onStudentUpdate }: StudentViewEditFormProps) {
  const { classes, sections, setClasses, setSections } = useStore()
  const [students, setStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [selectedClass, setSelectedClass] = useState("")
  const [selectedSection, setSelectedSection] = useState("")
  const [loading, setLoading] = useState(false)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [filterApplied, setFilterApplied] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<StudentRegistrationData>({
    resolver: zodResolver(studentRegistrationSchema),
  })

  useEffect(() => {
    loadClasses()
    loadStudents()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      loadSections(selectedClass)
    }
  }, [selectedClass])

  const loadClasses = async () => {
    try {
      const response = await classesApi.getClasses()
      setClasses(response.data.results || response.data)
    } catch (error) {
      console.error("Error loading classes:", error)
      toast.error("Failed to load classes")
    }
  }

  const loadSections = async (classId: string) => {
    try {
      const response = await classesApi.getSections(classId)
      setSections(response.data.results || response.data)
    } catch (error) {
      console.error("Error loading sections:", error)
      toast.error("Failed to load sections")
    }
  }

  const loadStudents = async () => {
    try {
      const response = await studentsApi.getStudents()
      const studentData = response.data.results || response.data
      setStudents(studentData)
      setFilteredStudents(studentData)
    } catch (error) {
      console.error("Error loading students:", error)
      toast.error("Failed to load students")
    }
  }

  const handleFilter = () => {
    setLoading(true)
    try {
      let filtered = students

      if (selectedClass) {
        const selectedClassName = classes.find((c) => c.id.toString() === selectedClass)?.name
        filtered = filtered.filter((student) => student.class_details?.name === selectedClassName)
      }

      if (selectedSection) {
        const selectedSectionName = sections.find((s) => s.id.toString() === selectedSection)?.name
        filtered = filtered.filter((student) => student.section_details?.name === selectedSectionName)
      }

      setFilteredStudents(filtered)
      setFilterApplied(true)
      toast.success(`Found ${filtered.length} students`)
    } catch (error) {
      console.error("Error filtering students:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setSelectedClass("")
    setSelectedSection("")
    setFilteredStudents(students)
    setFilterApplied(false)
    toast.success("Filters cleared")
  }

  const handleView = (student: Student) => {
    setSelectedStudent(student)
    setViewModalOpen(true)
  }

  const handleEdit = (student: Student) => {
    setSelectedStudent(student)
    const studentClass = classes.find((c) => c.name === student.class_details?.name)
    const studentSection = sections.find((s) => s.name === student.section_details?.name)

    reset({
      name: student.full_name,
      rollNumber: student.roll_number,
      class: studentClass?.id.toString() || "",
      section: studentSection?.id.toString() || "",
      fatherName: student.father_name,
      fatherPhone: student.father_phone,
      phoneNumber: student.phone_number || "",
      email: student.email || "",
      username: student.user?.username || "",
      password: "", // Don't pre-fill password
    })
    setEditModalOpen(true)
  }

  const onSubmitEdit = async (data: StudentRegistrationData) => {
    if (!selectedStudent) return

    setLoading(true)
    try {
      const updateData = {
        full_name: data.name,
        roll_number: data.rollNumber,
        class_id: Number.parseInt(data.class),
        section_id: Number.parseInt(data.section),
        father_name: data.fatherName,
        father_phone: data.fatherPhone,
        phone_number: data.phoneNumber,
        email: data.email,
        ...(data.password && { password: data.password }), // Only include password if provided
      }

      await studentsApi.updateStudent(selectedStudent.id, updateData)
      toast.success("Student updated successfully!")
      setEditModalOpen(false)
      loadStudents()
      onStudentUpdate?.()
    } catch (error: any) {
      console.error("Error updating student:", error)
      toast.error(error.response?.data?.message || "Failed to update student")
    } finally {
      setLoading(false)
    }
  }

  const handleAddStudent = () => {
    setAddModalOpen(true)
  }

  const handleAddSuccess = () => {
    setAddModalOpen(false)
    loadStudents()
  }

  const getFilterSummary = () => {
    if (!filterApplied) return "Showing all students"

    const parts = []
    if (selectedClass) {
      const className = classes.find((c) => c.id.toString() === selectedClass)?.name
      parts.push(`Class: ${className}`)
    }
    if (selectedSection) {
      const sectionName = sections.find((s) => s.id.toString() === selectedSection)?.name
      parts.push(`Section: ${sectionName}`)
    }

    return parts.length > 0
      ? `Filtered by ${parts.join(", ")} - ${filteredStudents.length} students found`
      : "Showing all students"
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Management</h1>
          <p className="text-gray-600">View, edit, and manage student information</p>
        </div>
        <Button onClick={handleAddStudent} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filter Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="space-y-2">
              <Label>Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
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
            </div>

            <div className="space-y-2">
              <Label>Section</Label>
              <Select value={selectedSection} onValueChange={setSelectedSection}>
                <SelectTrigger>
                  <SelectValue placeholder="Select section" />
                </SelectTrigger>
                <SelectContent>
                  {sections
                    .filter((section) => section.class_id.toString() === selectedClass)
                    .map((section) => (
                      <SelectItem key={section.id} value={section.id.toString()}>
                        {section.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button onClick={handleFilter} disabled={loading} className="flex-1">
                {loading ? "Loading..." : "Apply Filter"}
              </Button>
              <Button variant="outline" onClick={handleClear} className="flex-1 bg-transparent">
                Clear
              </Button>
            </div>
          </div>

          {/* Filter Summary */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 font-medium">{getFilterSummary()}</p>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle>Students List</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Roll Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Class
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Father Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      {filterApplied ? "No students found matching the selected filters" : "No students found"}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {student.roll_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.full_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.class_details?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.section_details?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{student.father_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(student)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button size="sm" onClick={() => handleEdit(student)}>
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Student Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
          </DialogHeader>
          <StudentRegistrationForm onSuccess={handleAddSuccess} onCancel={() => setAddModalOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">Name:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.full_name}</p>
                </div>
                <div>
                  <Label className="font-medium">Roll Number:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.roll_number}</p>
                </div>
                <div>
                  <Label className="font-medium">Class:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.class_details?.name}</p>
                </div>
                <div>
                  <Label className="font-medium">Section:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.section_details?.name}</p>
                </div>
                <div>
                  <Label className="font-medium">Father Name:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.father_name}</p>
                </div>
                <div>
                  <Label className="font-medium">Father Phone:</Label>
                  <p className="text-sm text-gray-600">{selectedStudent.father_phone}</p>
                </div>
                {selectedStudent.phone_number && (
                  <div>
                    <Label className="font-medium">Student Phone:</Label>
                    <p className="text-sm text-gray-600">{selectedStudent.phone_number}</p>
                  </div>
                )}
                {selectedStudent.email && (
                  <div className="col-span-2">
                    <Label className="font-medium">Email:</Label>
                    <p className="text-sm text-gray-600">{selectedStudent.email}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitEdit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Student Name *</Label>
                <Input id="edit-name" {...register("name")} placeholder="Enter student name" />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-rollNumber">Roll Number *</Label>
                <Input id="edit-rollNumber" {...register("rollNumber")} placeholder="Roll number" />
                {errors.rollNumber && <p className="text-sm text-red-600">{errors.rollNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-class">Class *</Label>
                <Select value={watch("class")} onValueChange={(value) => setValue("class", value)}>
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
                <Label htmlFor="edit-section">Section *</Label>
                <Select value={watch("section")} onValueChange={(value) => setValue("section", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select section" />
                  </SelectTrigger>
                  <SelectContent>
                    {sections
                      .filter((section) => section.class_id.toString() === watch("class"))
                      .map((section) => (
                        <SelectItem key={section.id} value={section.id.toString()}>
                          {section.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.section && <p className="text-sm text-red-600">{errors.section.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-fatherName">Father Name *</Label>
                <Input id="edit-fatherName" {...register("fatherName")} placeholder="Enter father's name" />
                {errors.fatherName && <p className="text-sm text-red-600">{errors.fatherName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-fatherPhone">Father Phone *</Label>
                <Input
                  id="edit-fatherPhone"
                  {...register("fatherPhone")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                />
                {errors.fatherPhone && <p className="text-sm text-red-600">{errors.fatherPhone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-phoneNumber">Student Phone</Label>
                <Input
                  id="edit-phoneNumber"
                  {...register("phoneNumber")}
                  placeholder="Enter student's mobile number"
                  maxLength={10}
                />
                {errors.phoneNumber && <p className="text-sm text-red-600">{errors.phoneNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" {...register("email")} placeholder="Enter email address" type="email" />
                {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-username">Username *</Label>
                <Input id="edit-username" {...register("username")} placeholder="Enter username" />
                {errors.username && <p className="text-sm text-red-600">{errors.username.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-password">Password (Leave blank to keep current)</Label>
                <Input id="edit-password" {...register("password")} placeholder="Enter new password" type="password" />
                {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Updating..." : "Update"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
