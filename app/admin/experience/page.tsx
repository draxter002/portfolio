"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { Experience } from "@/lib/types";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import { initialExperience } from "@/lib/mockData";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminExperiencePage() {
  const [experience, setExperience] = useState<Experience[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    role: "",
    company: "",
    start_date: "",
    end_date: "",
    location: "Remote",
    bullets: [] as string[],
    sort_order: 1,
  });

  const [bulletsText, setBulletsText] = useState("");
  const [deleteCandidate, setDeleteCandidate] = useState<Experience | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchExperience();
  }, []);

  const fetchExperience = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("experience").select("*").order("sort_order", { ascending: true });
      if (error || !data || data.length === 0) {
        setExperience(initialExperience.map((e, idx) => ({ ...e, id: `exp-${idx + 1}` })));
      } else {
        setExperience(data as Experience[]);
      }
    } catch {
      setExperience(initialExperience.map((e, idx) => ({ ...e, id: `exp-${idx + 1}` })));
    }
  };

  const handleStartCreate = () => {
    setEditingId(null);
    setFormData({
      role: "",
      company: "",
      start_date: "",
      end_date: "",
      location: "",
      bullets: [],
      sort_order: experience.length + 1,
    });
    setBulletsText("");
    setIsEditing(true);
  };

  const handleStartEdit = (exp: Experience) => {
    setEditingId(exp.id);
    setFormData({
      role: exp.role,
      company: exp.company,
      start_date: exp.start_date,
      end_date: exp.end_date,
      location: exp.location || "",
      bullets: exp.bullets || [],
      sort_order: exp.sort_order,
    });
    setBulletsText((exp.bullets || []).join("\n"));
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBullets = bulletsText.split("\n").map((b) => b.trim()).filter(Boolean);
    const payload = { ...formData, bullets: parsedBullets };

    try {
      const supabase = createClient();
      if (editingId) {
        await supabase.from("experience").update(payload).eq("id", editingId);
        setExperience((prev) => prev.map((e) => (e.id === editingId ? { ...e, ...payload } : e)));
      } else {
        const { data } = await supabase.from("experience").insert(payload).select().single();
        const newExp: Experience = data ? (data as Experience) : { ...payload, id: "exp-" + Date.now() };
        setExperience((prev) => [...prev, newExp]);
      }

      await triggerRevalidation();
      setIsEditing(false);
      setToastMessage({ message: "Experience record saved!", type: "success" });
    } catch {
      if (editingId) {
        setExperience((prev) => prev.map((e) => (e.id === editingId ? { ...e, ...payload } : e)));
      } else {
        setExperience((prev) => [...prev, { ...payload, id: "exp-" + Date.now() }]);
      }
      setIsEditing(false);
      setToastMessage({ message: "Saved (local cache updated).", type: "success" });
    }
  };

  const handleReorder = async (newOrder: Experience[]) => {
    const updated = newOrder.map((e, idx) => ({ ...e, sort_order: idx + 1 }));
    setExperience(updated);

    try {
      const supabase = createClient();
      for (const e of updated) {
        await supabase.from("experience").update({ sort_order: e.sort_order }).eq("id", e.id);
      }
      await triggerRevalidation();
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteCandidate) return;
    try {
      const supabase = createClient();
      await supabase.from("experience").delete().eq("id", deleteCandidate.id);
      setExperience((prev) => prev.filter((e) => e.id !== deleteCandidate.id));
      await triggerRevalidation();
      setToastMessage({ message: "Experience record deleted.", type: "success" });
    } catch {
      setExperience((prev) => prev.filter((e) => e.id !== deleteCandidate.id));
    } finally {
      setDeleteCandidate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Work Experience Timeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your employment history and internship milestones.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Experience</span>
          </button>
        )}
      </div>

      {isEditing && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Role" : "Add New Role"}
            </h3>
            <button type="button" onClick={() => setIsEditing(false)} className="p-1 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Role *</label>
              <input
                type="text"
                required
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="React.js Developer Intern"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Company *</label>
              <input
                type="text"
                required
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="Codetech IT Solutions"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Start Date *</label>
              <input
                type="text"
                required
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                placeholder="Jul 2026"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">End Date *</label>
              <input
                type="text"
                required
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                placeholder="Aug 2026 (or Present)"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Remote / City"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Bullet Points (One per line)</label>
            <textarea
              rows={4}
              value={bulletsText}
              onChange={(e) => setBulletsText(e.target.value)}
              placeholder="Built interactive features with JavaScript, HTML, CSS..."
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs"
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
        items={experience}
        onReorder={handleReorder}
        renderItem={(exp) => (
          <div className="flex items-center justify-between w-full py-1">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {exp.role} <span className="text-slate-400 font-normal">at</span> {exp.company}
              </h3>
              <p className="text-xs text-slate-500">
                {exp.start_date} – {exp.end_date} {exp.location && `• ${exp.location}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartEdit(exp)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteCandidate(exp)}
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
        title="Delete Experience"
        message={`Are you sure you want to delete ${deleteCandidate?.role} at ${deleteCandidate?.company}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      {toastMessage && <Toast message={toastMessage.message} type={toastMessage.type} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
