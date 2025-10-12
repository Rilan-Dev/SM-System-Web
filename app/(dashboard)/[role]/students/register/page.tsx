"use client";

import Layout from "@/components/layout/Layout";
import StudentRegistrationForm from "@/components/forms/StudentRegistrationForm";

export default function StudentRegisterPage() {
  return (
    <Layout>
      <div className="space-y-6">
        {/* <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Registration</h1>
          <p className="text-gray-600">Register a new student in the school</p>
        </div> */}
        <StudentRegistrationForm />
      </div>
    </Layout>
  );
}
