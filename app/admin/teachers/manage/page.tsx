"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import Layout from "@/components/layout/Layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "react-hot-toast"
import { mockTeachers } from "@/lib/mockData"
import type { Teacher } from "@/types"
import { Plus, Search, Eye, Edit, X, GraduationCap } from "lucide-react"

// Validation schemas
const teacherSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  phone_number: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  father_or_husband_name: z.string().min(2, "Father/Husband name must be at least 2 characters"),
  father_or_husband_phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits"),
  subject: z.string().min(2, "Subject is required"),
})

type TeacherForm = z.infer<typeof teacherSchema>

export default function TeacherManagement() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)

  // Filter states
  const [filters, setFilters] = useState({
    search: "",
  })

  // Forms
  const addForm = useForm<TeacherForm>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      full_name: "",
      phone_number: "",
      father_or_husband_name: "",
      father_or_husband_phone: "",
      subject: "",
    },
  })

  const editForm = useForm<TeacherForm>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      full_name: "",
      phone_number: "",
      father_or_husband_name: "",
      father_or_husband_phone: "",
      subject: "",
    },
  })

  // Load data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // Simulate API call with mock data
        await new Promise((resolve) => setTimeout(resolve, 500))
        setTeachers(mockTeachers)
        setFilteredTeachers(mockTeachers)
      } catch (error) {
        toast.error("Failed to load teachers")
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  // Filter teachers
  useEffect(() => {
    let filtered = teachers

    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (teacher) =>
          teacher.full_name.toLowerCase().includes(searchLower) ||
          teacher.phone_number.includes(filters.search) ||
          teacher.subject.toLowerCase().includes(searchLower),
      )
    }

    setFilteredTeachers(filtered)
  }, [teachers, filters])

  // Handle add teacher
  const handleAddTeacher = async (data: TeacherForm) => {
    try {
      const newTeacher: Teacher = {
        id: teachers.length + 1,
        full_name: data.full_name,
        phone_number: data.phone_number,
        father_or_husband_name: data.father_or_husband_name,
        father_or_husband_phone: data.father_or_husband_phone,
        subject: data.subject,
        email: `${data.full_name.toLowerCase().replace(/\s+/g, ".")}@tnschool.com`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }

      setTeachers((prev) => [...prev, newTeacher])
      addForm.reset()
      setIsAddOpen(false)
      toast.success("Teacher added successfully!")
    } catch (error) {
      toast.error("Failed to add teacher")
    }
  }

  // Handle edit teacher
  const handleEditTeacher = async (data: TeacherForm) => {
    if (!selectedTeacher) return

    try {
      const updatedTeacher = {
        ...selectedTeacher,
        full_name: data.full_name,
        phone_number: data.phone_number,
        father_or_husband_name: data.father_or_husband_name,
        father_or_husband_phone: data.father_or_husband_phone,
        subject: data.subject,
        updated_at: new Date().toISOString(),
      }

      setTeachers((prev) => prev.map((t) => (t.id === selectedTeacher.id ? updatedTeacher : t)))
      setIsEditOpen(false)
      setSelectedTeacher(null)
      toast.success("Teacher updated successfully!")
    } catch (error) {
      toast.error("Failed to update teacher")
    }
  }

  // Handle view
  const handleView = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setIsViewOpen(true)
  }

  // Handle edit dialog
  const handleEditDialog = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    editForm.reset({
      full_name: teacher.full_name,
      phone_number: teacher.phone_number,
      father_or_husband_name: teacher.father_or_husband_name,
      father_or_husband_phone: teacher.father_or_husband_phone,
      subject: teacher.subject,
    })
    setIsEditOpen(true)
  }

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: "",
    })
  }

  // Get filter summary
  const getFilterSummary = () => {
    if (filters.search) {
      return `Search: "${filters.search}"`
    }
    return "All Teachers"
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
              <GraduationCap className="h-8 w-8" />
              Teacher Management
            </h1>
            <p className="text-gray-600">Add new teachers and manage existing records</p>
          </div>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Teacher
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Teacher</DialogTitle>
              </DialogHeader>
              <form onSubmit={addForm.handleSubmit(handleAddTeacher)} className="space-y-4">
                <div>
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input id="full_name" {...addForm.register("full_name")} placeholder="Enter teacher name" />
                  {addForm.formState.errors.full_name && (
                    <p className="text-sm text-red-600">{addForm.formState.errors.full_name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone_number">Phone Number</Label>
                  <Input
                    id="phone_number"
                    {...addForm.register("phone_number")}
                    placeholder="Enter 10-digit phone number"
                  />
                  {addForm.formState.errors.phone_number && (
                    <p className="text-sm text-red-600">{addForm.formState.errors.phone_number.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" {...addForm.register("subject")} placeholder="Enter subject" />
                  {addForm.formState.errors.subject && (
                    <p className="text-sm text-red-600">{addForm.formState.errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="father_or_husband_name">Father/Husband Name</Label>
                  <Input
                    id="father_or_husband_name"
                    {...addForm.register("father_or_husband_name")}
                    placeholder="Enter father/husband name"
                  />
                  {addForm.formState.errors.father_or_husband_name && (
                    <p className="text-sm text-red-600">{addForm.formState.errors.father_or_husband_name.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="father_or_husband_phone">Father/Husband Phone</Label>
                  <Input
                    id="father_or_husband_phone"
                    {...addForm.register("father_or_husband_phone")}
                    placeholder="Enter 10-digit phone number"
                  />
                  {addForm.formState.errors.father_or_husband_phone && (
                    <p className="text-sm text-red-600">{addForm.formState.errors.father_or_husband_phone.message}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="flex-1">
                    Add Teacher
                  </Button>
                  <Button type="button" variant="outline" onClick={() => addForm.reset()} className="flex-1">
                    Clear
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Teachers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Search by Name, Phone, or Subject</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search teachers..."
                    value={filters.search}
                    onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex items-end">
                <Button variant="outline" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>

            {/* Filter Summary */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Showing:</span> {getFilterSummary()}
                <span className="ml-2 font-medium">({filteredTeachers.length} teachers)</span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Teachers Table */}
        <Card>
          <CardHeader>
            <CardTitle>Teachers List</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTeachers.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No teachers found matching your criteria.</p>
                {filters.search && (
                  <Button variant="outline" onClick={clearFilters} className="mt-2 bg-transparent">
                    Clear search to see all teachers
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium">Name</th>
                      <th className="text-left p-3 font-medium">Phone</th>
                      <th className="text-left p-3 font-medium">Subject</th>
                      <th className="text-left p-3 font-medium">Email</th>
                      <th className="text-left p-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTeachers.map((teacher) => (
                      <tr key={teacher.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium">{teacher.full_name}</td>
                        <td className="p-3">{teacher.phone_number}</td>
                        <td className="p-3">
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {teacher.subject}
                          </span>
                        </td>
                        <td className="p-3 text-sm text-gray-600">{teacher.email}</td>
                        <td className="p-3">
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleView(teacher)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleEditDialog(teacher)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* View Teacher Dialog */}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Teacher Details</DialogTitle>
            </DialogHeader>
            {selectedTeacher && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name</Label>
                    <p className="font-medium">{selectedTeacher.full_name}</p>
                  </div>
                  <div>
                    <Label>Phone Number</Label>
                    <p className="font-medium">{selectedTeacher.phone_number}</p>
                  </div>
                  <div>
                    <Label>Subject</Label>
                    <p className="font-medium">{selectedTeacher.subject}</p>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="font-medium">{selectedTeacher.email}</p>
                  </div>
                  <div>
                    <Label>Father/Husband Name</Label>
                    <p className="font-medium">{selectedTeacher.father_or_husband_name}</p>
                  </div>
                  <div>
                    <Label>Father/Husband Phone</Label>
                    <p className="font-medium">{selectedTeacher.father_or_husband_phone}</p>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Teacher Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Teacher</DialogTitle>
            </DialogHeader>
            <form onSubmit={editForm.handleSubmit(handleEditTeacher)} className="space-y-4">
              <div>
                <Label htmlFor="edit_full_name">Full Name</Label>
                <Input id="edit_full_name" {...editForm.register("full_name")} />
                {editForm.formState.errors.full_name && (
                  <p className="text-sm text-red-600">{editForm.formState.errors.full_name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="edit_phone_number">Phone Number</Label>
                <Input id="edit_phone_number" {...editForm.register("phone_number")} />
                {editForm.formState.errors.phone_number && (
                  <p className="text-sm text-red-600">{editForm.formState.errors.phone_number.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="edit_subject">Subject</Label>
                <Input id="edit_subject" {...editForm.register("subject")} />
                {editForm.formState.errors.subject && (
                  <p className="text-sm text-red-600">{editForm.formState.errors.subject.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="edit_father_or_husband_name">Father/Husband Name</Label>
                <Input id="edit_father_or_husband_name" {...editForm.register("father_or_husband_name")} />
                {editForm.formState.errors.father_or_husband_name && (
                  <p className="text-sm text-red-600">{editForm.formState.errors.father_or_husband_name.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="edit_father_or_husband_phone">Father/Husband Phone</Label>
                <Input id="edit_father_or_husband_phone" {...editForm.register("father_or_husband_phone")} />
                {editForm.formState.errors.father_or_husband_phone && (
                  <p className="text-sm text-red-600">{editForm.formState.errors.father_or_husband_phone.message}</p>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Update
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)} className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  )
}
