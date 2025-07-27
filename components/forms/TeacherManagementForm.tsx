"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { teacherSchema, type TeacherData } from "@/lib/validations"
import { teachersApi } from "@/lib/api"
import type { Teacher } from "@/types"
import { Eye, Edit, Plus, Search } from "lucide-react"
import toast from "react-hot-toast"

export default function TeacherManagementForm() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null)
  const [filterApplied, setFilterApplied] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TeacherData>({
    resolver: zodResolver(teacherSchema),
  })

  useEffect(() => {
    loadTeachers()
  }, [])

  const loadTeachers = async () => {
    try {
      const response = await teachersApi.getAll()
      const teacherData = response.results || response
      setTeachers(teacherData)
      setFilteredTeachers(teacherData)
    } catch (error) {
      console.error("Error loading teachers:", error)
      toast.error("Failed to load teachers")
    }
  }

  const handleSearch = () => {
    setLoading(true)
    try {
      let filtered = teachers

      if (searchTerm.trim()) {
        const search = searchTerm.toLowerCase()
        filtered = teachers.filter(
          (teacher) =>
            teacher.full_name.toLowerCase().includes(search) ||
            teacher.phone_number.includes(search) ||
            (teacher.subject && teacher.subject.toLowerCase().includes(search)),
        )
      }

      setFilteredTeachers(filtered)
      setFilterApplied(!!searchTerm.trim())
      toast.success(`Found ${filtered.length} teachers`)
    } catch (error) {
      console.error("Error searching teachers:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    setSearchTerm("")
    setFilteredTeachers(teachers)
    setFilterApplied(false)
    toast.success("Search cleared")
  }

  const handleView = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    setViewModalOpen(true)
  }

  const handleEdit = (teacher: Teacher) => {
    setSelectedTeacher(teacher)
    reset({
      name: teacher.full_name,
      phone: teacher.phone_number,
      fatherOrHusbandName: teacher.father_or_husband_name,
      fatherOrHusbandPhone: teacher.father_or_husband_phone,
      subject: teacher.subject || "",
    })
    setEditModalOpen(true)
  }

  const handleAdd = () => {
    reset({
      name: "",
      phone: "",
      fatherOrHusbandName: "",
      fatherOrHusbandPhone: "",
      subject: "",
    })
    setAddModalOpen(true)
  }

  const onSubmitAdd = async (data: TeacherData) => {
    setLoading(true)
    try {
      const teacherData = {
        full_name: data.name,
        phone_number: data.phone,
        father_or_husband_name: data.fatherOrHusbandName,
        father_or_husband_phone: data.fatherOrHusbandPhone,
        subject: data.subject,
        email: `${data.name.toLowerCase().replace(/\s+/g, ".")}@tnschool.com`,
      }

      await teachersApi.create(teacherData)
      toast.success("Teacher added successfully!")
      setAddModalOpen(false)
      loadTeachers()
    } catch (error: any) {
      console.error("Error adding teacher:", error)
      toast.error(error.response?.data?.message || "Failed to add teacher")
    } finally {
      setLoading(false)
    }
  }

  const onSubmitEdit = async (data: TeacherData) => {
    if (!selectedTeacher) return

    setLoading(true)
    try {
      const updateData = {
        full_name: data.name,
        phone_number: data.phone,
        father_or_husband_name: data.fatherOrHusbandName,
        father_or_husband_phone: data.fatherOrHusbandPhone,
        subject: data.subject,
      }

      await teachersApi.update(selectedTeacher.id, updateData)
      toast.success("Teacher updated successfully!")
      setEditModalOpen(false)
      loadTeachers()
    } catch (error: any) {
      console.error("Error updating teacher:", error)
      toast.error(error.response?.data?.message || "Failed to update teacher")
    } finally {
      setLoading(false)
    }
  }

  const getFilterSummary = () => {
    if (!filterApplied) return "Showing all teachers"

    return searchTerm.trim()
      ? `Search results for "${searchTerm}" - ${filteredTeachers.length} teachers found`
      : "Showing all teachers"
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Button */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Management</h1>
          <p className="text-gray-600">Add, view, and manage teacher information</p>
        </div>
        <Button onClick={handleAdd} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Teacher
        </Button>
      </div>

      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Teachers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1 space-y-2">
              <Label>Search by Name, Phone, or Subject</Label>
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Enter teacher name, phone number, or subject..."
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch} disabled={loading} className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                {loading ? "Searching..." : "Search"}
              </Button>
              <Button variant="outline" onClick={handleClear} className="bg-transparent">
                Clear
              </Button>
            </div>
          </div>

          {/* Search Summary */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-800 font-medium">{getFilterSummary()}</p>
          </div>
        </CardContent>
      </Card>

      {/* Teachers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Teachers List</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phone Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Father/Husband Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTeachers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      {filterApplied ? "No teachers found matching your search" : "No teachers found"}
                    </td>
                  </tr>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {teacher.full_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.phone_number}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{teacher.subject || "N/A"}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {teacher.father_or_husband_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button size="sm" variant="outline" onClick={() => handleView(teacher)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button size="sm" onClick={() => handleEdit(teacher)}>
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

      {/* Add Teacher Modal */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Teacher</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitAdd)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-name">Teacher Name *</Label>
                <Input id="add-name" {...register("name")} placeholder="Enter teacher name" />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="add-phone">Phone Number *</Label>
                <Input
                  id="add-phone"
                  {...register("phone")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                />
                {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="add-fatherOrHusbandName">Father/Husband Name *</Label>
                <Input
                  id="add-fatherOrHusbandName"
                  {...register("fatherOrHusbandName")}
                  placeholder="Enter father/husband name"
                />
                {errors.fatherOrHusbandName && (
                  <p className="text-sm text-red-600">{errors.fatherOrHusbandName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="add-fatherOrHusbandPhone">Father/Husband Phone *</Label>
                <Input
                  id="add-fatherOrHusbandPhone"
                  {...register("fatherOrHusbandPhone")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                />
                {errors.fatherOrHusbandPhone && (
                  <p className="text-sm text-red-600">{errors.fatherOrHusbandPhone.message}</p>
                )}
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="add-subject">Subject</Label>
                <Input id="add-subject" {...register("subject")} placeholder="Enter subject (optional)" />
                {errors.subject && <p className="text-sm text-red-600">{errors.subject.message}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Adding..." : "Add Teacher"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setAddModalOpen(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Teacher Details</DialogTitle>
          </DialogHeader>
          {selectedTeacher && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">Name:</Label>
                  <p className="text-sm text-gray-600">{selectedTeacher.full_name}</p>
                </div>
                <div>
                  <Label className="font-medium">Phone Number:</Label>
                  <p className="text-sm text-gray-600">{selectedTeacher.phone_number}</p>
                </div>
                <div>
                  <Label className="font-medium">Subject:</Label>
                  <p className="text-sm text-gray-600">{selectedTeacher.subject || "N/A"}</p>
                </div>
                <div>
                  <Label className="font-medium">Father/Husband Name:</Label>
                  <p className="text-sm text-gray-600">{selectedTeacher.father_or_husband_name}</p>
                </div>
                <div className="col-span-2">
                  <Label className="font-medium">Father/Husband Phone:</Label>
                  <p className="text-sm text-gray-600">{selectedTeacher.father_or_husband_phone}</p>
                </div>
                {selectedTeacher.email && (
                  <div className="col-span-2">
                    <Label className="font-medium">Email:</Label>
                    <p className="text-sm text-gray-600">{selectedTeacher.email}</p>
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
            <DialogTitle>Edit Teacher</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitEdit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Teacher Name *</Label>
                <Input id="edit-name" {...register("name")} placeholder="Enter teacher name" />
                {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone Number *</Label>
                <Input
                  id="edit-phone"
                  {...register("phone")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                />
                {errors.phone && <p className="text-sm text-red-600">{errors.phone.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-fatherOrHusbandName">Father/Husband Name *</Label>
                <Input
                  id="edit-fatherOrHusbandName"
                  {...register("fatherOrHusbandName")}
                  placeholder="Enter father/husband name"
                />
                {errors.fatherOrHusbandName && (
                  <p className="text-sm text-red-600">{errors.fatherOrHusbandName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-fatherOrHusbandPhone">Father/Husband Phone *</Label>
                <Input
                  id="edit-fatherOrHusbandPhone"
                  {...register("fatherOrHusbandPhone")}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                />
                {errors.fatherOrHusbandPhone && (
                  <p className="text-sm text-red-600">{errors.fatherOrHusbandPhone.message}</p>
                )}
              </div>

              <div className="col-span-2 space-y-2">
                <Label htmlFor="edit-subject">Subject</Label>
                <Input id="edit-subject" {...register("subject")} placeholder="Enter subject (optional)" />
                {errors.subject && <p className="text-sm text-red-600">{errors.subject.message}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Updating..." : "Update Teacher"}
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
