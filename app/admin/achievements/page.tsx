"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Save, X } from "lucide-react";
import { Achievement } from "@/lib/types";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import { initialAchievements } from "@/lib/mockData";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminAchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    type: "achievement" as "achievement" | "certification",
    issuer: "",
    date: "",
    url: "",
    sort_order: 1,
  });

  const [deleteCandidate, setDeleteCandidate] = useState<Achievement | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase.from("achievements").select("*").order("sort_order", { ascending: true });
      if (error || !data || data.length === 0) {
        setAchievements(initialAchievements.map((a, idx) => ({ ...a, id: `ach-${idx + 1}`, type: a.type as Achievement["type"] })));
      } else {
        setAchievements(data as Achievement[]);
      }
    } catch {
      setAchievements(initialAchievements.map((a, idx) => ({ ...a, id: `ach-${idx + 1}`, type: a.type as Achievement["type"] })));
    }
  };

  const handleStartCreate = () => {
    setEditingId(null);
    setFormData({
      title: "",
      type: "certification",
      issuer: "",
      date: "",
      url: "",
      sort_order: achievements.length + 1,
    });
    setIsEditing(true);
  };

  const handleStartEdit = (ach: Achievement) => {
    setEditingId(ach.id);
    setFormData({
      title: ach.title,
      type: ach.type,
      issuer: ach.issuer || "",
      date: ach.date || "",
      url: ach.url || "",
      sort_order: ach.sort_order,
    });
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const supabase = createClient();
      if (editingId) {
        await supabase.from("achievements").update(formData).eq("id", editingId);
        setAchievements((prev) => prev.map((a) => (a.id === editingId ? { ...a, ...formData } : a)));
      } else {
        const { data } = await supabase.from("achievements").insert(formData).select().single();
        const newAch: Achievement = data ? (data as Achievement) : { ...formData, id: "ach-" + Date.now() };
        setAchievements((prev) => [...prev, newAch]);
      }

      await triggerRevalidation();
      setIsEditing(false);
      setToastMessage({ message: "Achievement/Certification saved!", type: "success" });
    } catch {
      if (editingId) {
        setAchievements((prev) => prev.map((a) => (a.id === editingId ? { ...a, ...formData } : a)));
      } else {
        setAchievements((prev) => [...prev, { ...formData, id: "ach-" + Date.now() }]);
      }
      setIsEditing(false);
      setToastMessage({ message: "Saved (local cache updated).", type: "success" });
    }
  };

  const handleReorder = async (newOrder: Achievement[]) => {
    const updated = newOrder.map((a, idx) => ({ ...a, sort_order: idx + 1 }));
    setAchievements(updated);

    try {
      const supabase = createClient();
      for (const a of updated) {
        await supabase.from("achievements").update({ sort_order: a.sort_order }).eq("id", a.id);
      }
      await triggerRevalidation();
    } catch {}
  };

  const handleDelete = async () => {
    if (!deleteCandidate) return;
    try {
      const supabase = createClient();
      await supabase.from("achievements").delete().eq("id", deleteCandidate.id);
      setAchievements((prev) => prev.filter((a) => a.id !== deleteCandidate.id));
      await triggerRevalidation();
      setToastMessage({ message: "Item deleted.", type: "success" });
    } catch {
      setAchievements((prev) => prev.filter((a) => a.id !== deleteCandidate.id));
    } finally {
      setDeleteCandidate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Achievements & Certifications
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage honors, Google/Cisco certifications, and event achievements.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        )}
      </div>

      {isEditing && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
              {editingId ? "Edit Item" : "Add Item"}
            </h3>
            <button type="button" onClick={() => setIsEditing(false)} className="p-1 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Python Essentials / Prompt Design in Vertex AI"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Achievement["type"] })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="certification">Certification</option>
                <option value="achievement">Achievement</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Issuer / Organization</label>
              <input
                type="text"
                value={formData.issuer}
                onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
                placeholder="Cisco / Google Cloud / JIIT Noida"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Date / Year</label>
              <input
                type="text"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                placeholder="2025"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1">Verification URL (optional)</label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4" />
              <span>Save Item</span>
            </button>
          </div>
        </form>
      )}

      <SortableList
        items={achievements}
        onReorder={handleReorder}
        renderItem={(ach) => (
          <div className="flex items-center justify-between w-full py-1">
            <div className="flex items-center gap-3">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${ach.type === "certification" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"}`}>
                {ach.type}
              </span>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {ach.issuer && <span>{ach.issuer} </span>}
                  {ach.date && <span>• {ach.date}</span>}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartEdit(ach)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteCandidate(ach)}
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
        title="Delete Item"
        message={`Are you sure you want to delete ${deleteCandidate?.title}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      {toastMessage && <Toast message={toastMessage.message} type={toastMessage.type} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
