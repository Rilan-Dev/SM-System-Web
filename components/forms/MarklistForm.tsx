"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/components/ui/use-toast";
import { examsApi, academicsApi, classesApi } from "@/lib/api";
import type { EvaluationType, AcademicYear, Class, Section } from "@/types";
import { marklistCreateSchema } from "@/lib/validations";
import { useStore } from "@/store/useStore";

type FormValues = z.infer<typeof marklistCreateSchema>;

export default function MarklistForm({ onCreated }: { onCreated?: (id: number) => void }) {
  const { toast } = useToast();
  const { user } = useStore();
  const form = useForm<FormValues>({ resolver: zodResolver(marklistCreateSchema), defaultValues: { evaluation_type: 0, academic_year: 0, class_id: 0, section_id: 0, subject_name: "" } });

  const [evaluationTypes, setEvaluationTypes] = useState<EvaluationType[]>([]);
  const [years, setYears] = useState<AcademicYear[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [loadingInit, setLoadingInit] = useState<boolean>(false);
  const [loadingSections, setLoadingSections] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const run = async () => {
      setLoadingInit(true);
      try {
        const [etRes, yearRes, classRes] = await Promise.all([
          examsApi.getEvaluationTypes(),
          academicsApi.getAllAcademicYears(),
          classesApi.getAll(),
        ]);
        setEvaluationTypes(etRes.data?.results ?? etRes.data ?? []);
        setYears(yearRes.data?.results ?? yearRes.data ?? []);
        setClasses(classRes.data ?? []);
      } catch (e: any) {
        toast({ title: "Failed to load form data", description: e?.message ?? "Unknown error", variant: "destructive" });
      } finally {
        setLoadingInit(false);
      }
      try {
        const raw = typeof window !== "undefined" ? window.localStorage.getItem("subjects:list") : null;
        if (raw) setSubjects(JSON.parse(raw));
      } catch { }
    };
    run();
  }, [toast]);

  const classId = form.watch("class_id");
  useEffect(() => {
    const loadSections = async () => {
      if (!classId) {
        setSections([]);
        return;
      }
      setLoadingSections(true);
      try {
        const res = await classesApi.getSections(Number(classId));
        setSections(res.data ?? []);
      } catch (e: any) {
        toast({ title: "Failed to load sections", description: e?.message ?? "Unknown error", variant: "destructive" });
      } finally {
        setLoadingSections(false);
      }
    };
    loadSections();
  }, [classId, toast]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (!user?.id) {
        toast({ title: "Not authenticated", description: "User ID missing for created_by.", variant: "destructive" });
        return;
      }
      setSubmitting(true);
      const payload = { ...values, created_by: Number(user.id) } as any;
      const res = await examsApi.createMarklist(payload);
      toast({ title: "Marklist created" });
      onCreated?.(res.data.id);
    } catch (e: any) {
      toast({ title: "Failed to create marklist", description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField name="evaluation_type" control={form.control} render={({ field }) => (
            <FormItem>
              <FormLabel>Evaluation Type</FormLabel>
              <FormControl>
                <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))} disabled={loadingInit}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingInit ? "Loading..." : "Select evaluation type"} />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingInit ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading evaluation types...</div>
                    ) : (
                      evaluationTypes.map((et) => (
                        <SelectItem key={et.id} value={String(et.id)}>{et.name}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField name="academic_year" control={form.control} render={({ field }) => (
            <FormItem>
              <FormLabel>Academic Year</FormLabel>
              <FormControl>
                <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))} disabled={loadingInit}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingInit ? "Loading..." : "Select academic year"} />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingInit ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading years...</div>
                    ) : (
                      years.map((y) => (
                        <SelectItem key={y.id} value={String(y.id)}>{y.year}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField name="class_id" control={form.control} render={({ field }) => (
            <FormItem>
              <FormLabel>Class</FormLabel>
              <FormControl>
                <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))} disabled={loadingInit}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingInit ? "Loading..." : "Select class"} />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingInit ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading classes...</div>
                    ) : (
                      classes.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField name="section_id" control={form.control} render={({ field }) => (
            <FormItem>
              <FormLabel>Section</FormLabel>
              <FormControl>
                <Select value={String(field.value || "")} onValueChange={(v) => field.onChange(Number(v))} disabled={!classId || loadingSections}>
                  <SelectTrigger>
                    <SelectValue placeholder={classId ? (loadingSections ? "Loading sections..." : "Select section") : "Select class first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingSections ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading sections...</div>
                    ) : (
                      sections.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )} />

          <FormField name="subject_name" control={form.control} render={({ field }) => (
            <FormItem>
              <FormLabel>Subject</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Mathematics" value={field.value} onChange={field.onChange} list="subjects-list" />
              </FormControl>
              <datalist id="subjects-list">
                {subjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              <FormMessage />
            </FormItem>
          )} />
        </div>

        <Button type="submit" disabled={submitting}>{submitting ? "Creating..." : "Create Marklist"}</Button>
      </form>
    </Form>
  );
}