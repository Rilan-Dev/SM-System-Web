"use client";

import { useState, useEffect } from "react";
import TeacherManagementForm from "@/components/forms/TeacherManagementForm";
import { toast } from "react-hot-toast";
import { teachersApi } from "@/lib/api";
import type { Teacher } from "@/types";
import { Loader2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import AttendanceForm from "@/components/forms/AttendanceForm";

export default function AttendanceManagePage() {
  const [loading, setLoading] = useState(true);

  // if (loading) {
  //   return (
  //     <Layout>
  //       <div className="flex items-center justify-center h-64">
  //         <div className="flex items-center gap-2">
  //           <Loader2 className="h-6 w-6 animate-spin" />
  //           <span>Loading teachers...</span>
  //         </div>
  //       </div>
  //     </Layout>
  //   );
  // }

  return (
    <Layout>
      <AttendanceForm />
    </Layout>
  );
}
