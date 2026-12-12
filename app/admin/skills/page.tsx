"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { SkillGroup, Skill } from "@/lib/types";
import { SortableList } from "@/components/admin/SortableList";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Toast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import { initialSkillGroups } from "@/lib/mockData";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminSkillsPage() {
  const [skillGroups, setSkillGroups] = useState<(SkillGroup & { skills: Skill[] })[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newSkillInputs, setNewSkillInputs] = useState<Record<string, string>>({});
  const [deleteCandidate, setDeleteCandidate] = useState<{ type: "group" | "skill"; id: string; name: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("skill_groups")
        .select("*, skills(*)")
        .order("sort_order", { ascending: true });

      if (error || !data || data.length === 0) {
        // Fallback to initial groups
        setSkillGroups(
          initialSkillGroups.map((g, gIdx) => ({
            id: `grp-${gIdx + 1}`,
            name: g.name,
            sort_order: g.sort_order,
            skills: g.skills.map((s, sIdx) => ({
              id: `skl-${gIdx + 1}-${sIdx + 1}`,
              group_id: `grp-${gIdx + 1}`,
              name: s,
              sort_order: sIdx + 1,
            })),
          }))
        );
      } else {
        const formatted = data.map((g: { id: string; name: string; sort_order: number; skills?: Skill[] }) => ({
          ...g,
          skills: (g.skills || []).sort((a: Skill, b: Skill) => a.sort_order - b.sort_order),
        }));
        setSkillGroups(formatted);
      }
    } catch {
      setSkillGroups(
        initialSkillGroups.map((g, gIdx) => ({
          id: `grp-${gIdx + 1}`,
          name: g.name,
          sort_order: g.sort_order,
          skills: g.skills.map((s, sIdx) => ({
            id: `skl-${gIdx + 1}-${sIdx + 1}`,
            group_id: `grp-${gIdx + 1}`,
            name: s,
            sort_order: sIdx + 1,
          })),
        }))
      );
    }
  };

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    try {
      const supabase = createClient();
      const newOrder = skillGroups.length + 1;
      const { data } = await supabase
        .from("skill_groups")
        .insert({ name: newGroupName.trim(), sort_order: newOrder })
        .select()
        .single();

      const newGroupObj: SkillGroup & { skills: Skill[] } = {
        id: data?.id || "grp-" + Date.now(),
        name: newGroupName.trim(),
        sort_order: newOrder,
        skills: [],
      };

      setSkillGroups([...skillGroups, newGroupObj]);
      setNewGroupName("");
      await triggerRevalidation();
      setToastMessage({ message: `Group "${newGroupObj.name}" created!`, type: "success" });
    } catch {
      const newGroupObj: SkillGroup & { skills: Skill[] } = {
        id: "grp-" + Date.now(),
        name: newGroupName.trim(),
        sort_order: skillGroups.length + 1,
        skills: [],
      };
      setSkillGroups([...skillGroups, newGroupObj]);
      setNewGroupName("");
      setToastMessage({ message: "Group added (local update).", type: "success" });
    }
  };

  const handleAddSkill = async (groupId: string) => {
    const skillName = newSkillInputs[groupId]?.trim();
    if (!skillName) return;

    const group = skillGroups.find((g) => g.id === groupId);
    const newOrder = (group?.skills?.length || 0) + 1;

    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("skills")
        .insert({ group_id: groupId, name: skillName, sort_order: newOrder })
        .select()
        .single();

      const newSkill: Skill = {
        id: data?.id || "skl-" + Date.now(),
        group_id: groupId,
        name: skillName,
        sort_order: newOrder,
      };

      setSkillGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, skills: [...g.skills, newSkill] } : g))
      );
      setNewSkillInputs({ ...newSkillInputs, [groupId]: "" });
      await triggerRevalidation();
      setToastMessage({ message: `Added "${skillName}"!`, type: "success" });
    } catch {
      const newSkill: Skill = {
        id: "skl-" + Date.now(),
        group_id: groupId,
        name: skillName,
        sort_order: newOrder,
      };
      setSkillGroups((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, skills: [...g.skills, newSkill] } : g))
      );
      setNewSkillInputs({ ...newSkillInputs, [groupId]: "" });
    }
  };

  const handleReorderGroups = async (newOrder: (SkillGroup & { skills: Skill[] })[]) => {
    const updated = newOrder.map((g, idx) => ({ ...g, sort_order: idx + 1 }));
    setSkillGroups(updated);

    try {
      const supabase = createClient();
      for (const g of updated) {
        await supabase.from("skill_groups").update({ sort_order: g.sort_order }).eq("id", g.id);
      }
      await triggerRevalidation();
    } catch {}
  };

  const handleDeleteConfirm = async () => {
    if (!deleteCandidate) return;

    try {
      const supabase = createClient();
      if (deleteCandidate.type === "group") {
        await supabase.from("skill_groups").delete().eq("id", deleteCandidate.id);
        setSkillGroups((prev) => prev.filter((g) => g.id !== deleteCandidate.id));
      } else {
        await supabase.from("skills").delete().eq("id", deleteCandidate.id);
        setSkillGroups((prev) =>
          prev.map((g) => ({
            ...g,
            skills: g.skills.filter((s) => s.id !== deleteCandidate.id),
          }))
        );
      }
      await triggerRevalidation();
      setToastMessage({ message: "Item deleted.", type: "success" });
    } catch {
      if (deleteCandidate.type === "group") {
        setSkillGroups((prev) => prev.filter((g) => g.id !== deleteCandidate.id));
      } else {
        setSkillGroups((prev) =>
          prev.map((g) => ({
            ...g,
            skills: g.skills.filter((s) => s.id !== deleteCandidate.id),
          }))
        );
      }
    } finally {
      setDeleteCandidate(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Skills & Categories Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Reorder skill groups and badges with drag-and-drop or keyboard controls.
          </p>
        </div>

        {/* Add Group inline */}
        <form onSubmit={handleAddGroup} className="flex items-center gap-2">
          <input
            type="text"
            required
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="New group name..."
            className="px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Group</span>
          </button>
        </form>
      </div>

      {/* Sortable Groups */}
      <SortableList
        items={skillGroups}
        onReorder={handleReorderGroups}
        renderItem={(group) => (
          <div className="space-y-3 w-full py-1">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                {group.name} ({group.skills.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setDeleteCandidate({ type: "group", id: group.id, name: group.name })
                }
                className="p-1 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                aria-label={`Delete group ${group.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Badges in group */}
            <div className="flex flex-wrap items-center gap-1.5">
              {group.skills.map((skill) => (
                <span
                  key={skill.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                >
                  <span>{skill.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteCandidate({ type: "skill", id: skill.id, name: skill.name })
                    }
                    className="text-slate-400 hover:text-red-500 p-0.5"
                    aria-label={`Delete ${skill.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}

              {/* Add skill pill */}
              <div className="inline-flex items-center gap-1">
                <input
                  type="text"
                  placeholder="+ Add skill..."
                  value={newSkillInputs[group.id] || ""}
                  onChange={(e) =>
                    setNewSkillInputs({ ...newSkillInputs, [group.id]: e.target.value })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill(group.id);
                    }
                  }}
                  className="px-2 py-0.5 text-xs rounded-md border border-dashed border-slate-300 dark:border-slate-700 bg-transparent w-24 focus:w-36 transition-all"
                />
              </div>
            </div>
          </div>
        )}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        title={`Delete ${deleteCandidate?.type === "group" ? "Skill Group" : "Skill"}`}
        message={`Are you sure you want to remove "${deleteCandidate?.name}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteCandidate(null)}
      />

      {toastMessage && (
        <Toast
          message={toastMessage.message}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
}
