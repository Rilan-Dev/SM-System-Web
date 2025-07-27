"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { studentRegistrationSchema, type StudentRegistrationData } from "@/lib/validations"
import { studentsApi, classesApi } from "@/lib/api"
import { useStore } from "@/store/useStore"
import { UserPlus, Save, RotateCcw } from "lucide-react"
import { toast } from "sonner"

interface StudentRegistrationFormProps {
  onSuccess?: () => void
  onCancel?: () => void
}

export function StudentRegistrationForm({ onSuccess, onCancel }: StudentRegistrationFormProps) {
  const { classes, sections, setClasses, setSections } = useStore()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StudentRegistrationData>({
    resolver: zodResolver(studentRegistrationSchema),
    defaultValues: {
      name: "",
      rollNumber: "",
      class: "",
      section: "",
      fatherName: "",
      fatherPhone: "",
      phoneNumber: "",
      username: "",
      password: "",
      email: "",
    },
  })

  const selectedClass = watch("class")

  useEffect(() => {
    loadClasses()
  }, [])

  useEffect(() => {
    if (selectedClass) {
      loadSections(selectedClass)
      // Clear section when class changes
      setValue("section", "")
    }
  }, [selectedClass, setValue])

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

  const onSubmit = async (data: StudentRegistrationData) => {
    setLoading(true)
    try {
      const studentData = {
        full_name: data.name,
        roll_number: data.rollNumber,
        class_id: Number.parseInt(data.class),
        section_id: Number.parseInt(data.section),
        father_name: data.fatherName,
        father_phone: data.fatherPhone,
        phone_number: data.phoneNumber,
        username: data.username,
        password: data.password,
        email: data.email,
      }

      await studentsApi.createStudent(studentData)
      toast.success("Student registered successfully!")
      reset()
      onSuccess?.()
    } catch (error: any) {
      console.error("Error registering student:", error)
      toast.error(error.response?.data?.message || "Failed to register student")
    } finally {
      setLoading(false)
    }
  }

  const handleClear = () => {
    reset()
    toast.success("Form cleared")
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Student Registration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Student Name *</Label>
              <Input id="name" {...register("name")} placeholder="Enter student name" />
              {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rollNumber">Roll Number *</Label>
              <Input id="rollNumber" {...register("rollNumber")} placeholder="Enter roll number" />
              {errors.rollNumber && <p className="text-sm text-red-600">{errors.rollNumber.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="class">Class *</Label>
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
              <Label htmlFor="section">Section *</Label>
              <Select value={watch("section")} onValueChange={(value) => setValue("section", value)}>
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
              {errors.section && <p className="text-sm text-red-600">{errors.section.message}</p>}
            </div>
          </div>

          {/* Parent Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fatherName">Father Name *</Label>
              <Input id="fatherName" {...register("fatherName")} placeholder="Enter father's name" />
              {errors.fatherName && <p className="text-sm text-red-600">{errors.fatherName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fatherPhone">Father Phone *</Label>
              <Input
                id="fatherPhone"
                {...register("fatherPhone")}
                placeholder="Enter 10-digit mobile number"
                maxLength={10}
              />
              {errors.fatherPhone && <p className="text-sm text-red-600">{errors.fatherPhone.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Student Phone</Label>
              <Input
                id="phoneNumber"
                {...register("phoneNumber")}
                placeholder="Enter student's mobile number (optional)"
                maxLength={10}
              />
              {errors.phoneNumber && <p className="text-sm text-red-600">{errors.phoneNumber.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" {...register("email")} placeholder="Enter email address (optional)" type="email" />
              {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
            </div>
          </div>

          {/* Login Credentials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username *</Label>
              <Input id="username" {...register("username")} placeholder="Enter username for login" />
              {errors.username && <p className="text-sm text-red-600">{errors.username.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input id="password" {...register("password")} placeholder="Enter password" type="password" />
              {errors.password && <p className="text-sm text-red-600">{errors.password.message}</p>}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Registering...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Register Student
                </>
              )}
            </Button>
            <Button type="button" variant="outline" onClick={handleClear} className="flex-1 bg-transparent">
              <RotateCcw className="h-4 w-4 mr-2" />
              Clear Form
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default StudentRegistrationForm
