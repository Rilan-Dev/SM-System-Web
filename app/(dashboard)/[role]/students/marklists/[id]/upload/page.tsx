"use client";

import MarklistsSPA from "@/components/marklists/MarklistsSPA";

export default function UploadMarksPage({ params }: { params: { id: string } }) {
  return <MarklistsSPA initialView="upload" marklistId={Number(params.id)} />;
}