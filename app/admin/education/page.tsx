"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { Education } from "@/lib/types";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import { initialEducation } from "@/lib/mockData";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminEducationPage() {
  const [education, setEducation] = useState<Education[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    institution: "",
    degree: "",
    start_year: "2023",
    end_year: "2027",
    coursework: [] as string[],
    sort_order: 1,
  });

  const [courseworkText, setCourseworkText] = useState("");
  const [deleteCandidate, setDeleteCandidate] = useState<Education | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchEducation();
  }, []);

  const fetchEducation = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("education").select("*").order("sort_order", { ascending: true });
      if (error || !data || data.length === 0) {
        setEducation(initialEducation.map((edu, idx) => ({ ...edu, id: `edu-${idx + 1}` })));
      } else {
        setEducation(data as Education[]);
      }
    } catch {
      setEducation(initialEducation.map((edu, idx) => ({ ...edu, id: `edu-${idx + 1}` })));
    }
  };

  const handleStartCreate = () => {
    setEditingId(null);
    setFormData({
      institution: "",
      degree: "",
      start_year: "2023",
      end_year: "2027",
      coursework: [],
      sort_order: education.length + 1,
    });
    setCourseworkText("");
    setIsEditing(true);
  };

  const handleStartEdit = (edu: Education) => {
    setEditingId(edu.id);
    setFormData({
      institution: edu.institution,
      degree: edu.degree,
      start_year: edu.start_year,
      end_year: edu.end_year,
      coursework: edu.coursework || [],
      sort_order: edu.sort_order,
    });
    setCourseworkText((edu.coursework || []).join(", "));
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCourses = courseworkText.split(",").map((c) => c.trim()).filter(Boolean);
    const payload = { ...formData, coursework: parsedCourses };

    try {
      const supabase = createClient();
      if (editingId) {
        await supabase.from("education").update(payload).eq("id", editingId);
        setEducation((prev) => prev.map((e) => (e.id === editingId ? { ...e, ...payload } : e)));
      } else {
        const { data } = await supabase.from("education").insert(payload).select().single();
        const newEdu: Education = data ? (data as Education) : { ...payload, id: "edu-" + Date.now() };
        setEducation((prev) => [...prev, newEdu]);
      }

      await triggerRevalidation();
      setIsEditing(false);
      setToastMessage({ message: "Education record saved!", type: "success" });
    } catch {
      if (editingId) {
        setEducation((prev) => prev.map((e) => (e.id === editingId ? { ...e, ...payload } : e)));
      } else {
        setEducation((prev) => [...prev, { ...payload, id: "edu-" + Date.now() }]);
      }
      setIsEditing(false);
      setToastMessage({ message: "Saved (local cache updated).", type: "success" });
    }
  };

  const handleReorder = async (newOrder: Education[]) => {
    const updated = newOrder.map((e, idx) => ({ ...e, sort_order: idx + 1 }));
    setEducation(updated);

    try {
      const supabase = createClient();
      for (const e of updated) {
        await supabase.from("education").update({ sort_order: e.sort_order }).eq("id", e.id);
      }
      await triggerRevalidation();
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteCandidate) return;
    try {
      const supabase = createClient();
      await supabase.from("education").delete().eq("id", deleteCandidate.id);
      setEducation((prev) => prev.filter((e) => e.id !== deleteCandidate.id));
      await triggerRevalidation();
      setToastMessage({ message: "Education record deleted.", type: "success" });
    } catch {
      setEducation((prev) => prev.filter((e) => e.id !== deleteCandidate.id));
    } finally {
      setDeleteCandidate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Education & Academic Background
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your degrees, universities, and relevant coursework.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Education</span>
          </button>
        )}
      </div>

      {isEditing && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Education" : "Add Education"}
            </h3>
            <button type="button" onClick={() => setIsEditing(false)} className="p-1 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Institution *</label>
            <input
              type="text"
              required
              value={formData.institution}
              onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
              placeholder="Jaypee Institute of Information Technology (JIIT), Noida"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Degree *</label>
            <input
              type="text"
              required
              value={formData.degree}
              onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
              placeholder="BTech in Computer Science and Engineering"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Start Year *</label>
              <input
                type="text"
                required
                value={formData.start_year}
                onChange={(e) => setFormData({ ...formData, start_year: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">End Year *</label>
              <input
                type="text"
                required
                value={formData.end_year}
                onChange={(e) => setFormData({ ...formData, end_year: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Relevant Coursework (Comma separated)</label>
            <textarea
              rows={3}
              value={courseworkText}
              onChange={(e) => setCourseworkText(e.target.value)}
              placeholder="DSA, OS, DBMS, Computer Networks, OOP, SDLC..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4" />
              <span>Save Record</span>
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={education}
        onReorder={handleReorder}
        renderItem={(edu) => (
          <div className="flex items-center justify-between w-full py-1">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {edu.degree}
              </h3>
              <p className="text-xs text-slate-500">
                {edu.institution} ({edu.start_year} – {edu.end_year})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartEdit(edu)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteCandidate(edu)}
                className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      />

      <ConfirmDialog
        isOpen={!!deleteCandidate}
        title="Delete Education"
        message={`Are you sure you want to delete ${deleteCandidate?.degree}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      {toastMessage && <Toast message={toastMessage.message} type={toastMessage.type} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
