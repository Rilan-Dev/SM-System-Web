"use client";

import Layout from "@/components/layout/Layout";
import PaymentMedicalForm from "@/components/forms/PaymentMedicalForm";

export default function PaymentMedicalPage() {
  return (
    <Layout>
      <div className="space-y-6">
        {/* <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment & Medical Records</h1>
          <p className="text-gray-600">Manage student payments and medical records</p>
        </div> */}
        <PaymentMedicalForm />
      </div>
    </Layout>
  );
}
