"use client";

import MarklistsSPA from "@/components/marklists/MarklistsSPA";

export default function ViewMarklistPage({ params }: { params: { id: string } }) {
  return <MarklistsSPA initialView="view" marklistId={Number(params.id)} />;
}