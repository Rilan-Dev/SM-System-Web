"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { examsApi } from "@/lib/api";
import { bulkUploadMarksSchema } from "@/lib/validations";

type FormValues = z.infer<typeof bulkUploadMarksSchema>;

export default function MarksUploadForm({ marklistId, onUploaded }: { marklistId: number; onUploaded?: () => void }) {
  const { toast } = useToast();
  const form = useForm<FormValues>({ resolver: zodResolver(bulkUploadMarksSchema), defaultValues: { entries: [{ student: 0, marks_obtained: 0, remarks: "" }] } });
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "entries" });

  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (values: FormValues) => {
    try {
      setSubmitting(true);
      await examsApi.bulkUploadMarks(marklistId, values);
      toast({ title: "Marks uploaded" });
      onUploaded?.();
    } catch (e: any) {
      toast({ title: "Failed to upload marks", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-3">
          {fields.map((field, idx) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <FormField name={`entries.${idx}.student`} control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Student ID</FormLabel>
                  <FormControl>
                    <Input type="number" min={1} placeholder="e.g., 101" value={field.value as any} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField name={`entries.${idx}.marks_obtained`} control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Marks</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} max={100} step="0.5" placeholder="0 - 100" value={field.value as any} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField name={`entries.${idx}.remarks`} control={form.control} render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks</FormLabel>
                  <FormControl>
                    <Input placeholder="Optional" value={field.value as any} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex gap-2">
                <Button type="button" variant="destructive" onClick={() => remove(idx)}>Remove</Button>
              </div>
            </div>
          ))}
          <div>
            <Button type="button" variant="secondary" onClick={() => append({ student: 0, marks_obtained: 0, remarks: "" })}>Add Row</Button>
          </div>
        </div>

        <Button type="submit" disabled={submitting}>{submitting ? "Uploading..." : "Upload Marks"}</Button>
      </form>
    </Form>
  );
}