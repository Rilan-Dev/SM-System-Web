"use client"

import Layout from "@/components/layout/Layout"
import AttendanceForm from "@/components/forms/AttendanceForm"

export default function AttendancePage() {
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
          <p className="text-gray-600">Mark attendance for students and teachers</p>
        </div>
        <AttendanceForm />
      </div>
    </Layout>
  )
}
