"use client";

import MarklistsSPA from "@/components/marklists/MarklistsSPA";
import FilteredMarklists from "@/components/marklists/FilteredMarklists";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RoleGate from "@/components/RoleGate";
import Layout from "@/components/layout/Layout";

export default function MarklistsPage() {
  return (
    <RoleGate>
      <Layout>
        <div className="space-y-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold">Marklists</h1>
            <p className="text-muted-foreground">Browse all marklists or use filters to drill down.</p>
          </div>

          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="all" className="w-full">All Marklists</TabsTrigger>
              <TabsTrigger value="filtered" className="w-full">Filtered View</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="pt-4">
              <MarklistsSPA initialView="list" hideCreate />
            </TabsContent>

            <TabsContent value="filtered" className="pt-4">
              <FilteredMarklists />
            </TabsContent>
          </Tabs>
        </div>
      </Layout>
    </RoleGate>
  );
}