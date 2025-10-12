"use client";

import { useState, useEffect } from "react";
import TeacherManagementForm from "@/components/forms/TeacherManagementForm";
import { toast } from "react-hot-toast";
import { teachersApi } from "@/lib/api";
import type { Teacher } from "@/types";
import { Loader2 } from "lucide-react";
import Layout from "@/components/layout/Layout";

export default function TeachersManagePage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const response = await teachersApi.getAll();
      const teacherData = Array.isArray(response.data)
        ? response.data
        : response.data?.results || [];
      setTeachers(teacherData);
    } catch (error: any) {
      console.error("Error loading teachers:", error);
      toast.error(error.response?.data?.message || "Failed to load teachers");
      setTeachers([]); // Ensure it's always an array
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading teachers...</span>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <TeacherManagementForm teachers={teachers} loadTeachers={loadTeachers} />
    </Layout>
  );
}
