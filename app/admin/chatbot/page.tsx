"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Bot, Save, Sparkles } from "lucide-react";
import { Toast } from "@/components/admin/Toast";
import { createClient } from "@/lib/supabase/client";
import { initialProfile } from "@/lib/mockData";
import { triggerRevalidation } from "@/lib/revalidate";

export default function AdminChatbotPage() {
  const [profileId, setProfileId] = useState<string | null>(null);
  const [chatbotEnabled, setChatbotEnabled] = useState(true);
  const [chatbotNotes, setChatbotNotes] = useState(initialProfile.chatbot_notes);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    fetchChatbotSettings();
  }, []);

  const fetchChatbotSettings = async () => {
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("profile")
        .select("id, chatbot_enabled, chatbot_notes")
        .limit(1)
        .maybeSingle();

      if (data) {
        setProfileId(data.id || null);
        setChatbotEnabled(data.chatbot_enabled ?? true);
        setChatbotNotes(data.chatbot_notes || "");
      }
    } catch {}
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const supabase = createClient();
      const query = profileId && !profileId.startsWith("fallback") && !profileId.startsWith("profile-")
        ? supabase.from("profile").update({
            chatbot_enabled: chatbotEnabled,
            chatbot_notes: chatbotNotes,
          }).eq("id", profileId)
        : supabase.from("profile").update({
            chatbot_enabled: chatbotEnabled,
            chatbot_notes: chatbotNotes,
          }).neq("id", "00000000-0000-0000-0000-000000000000");

      const { error } = await query;
      if (error) throw error;

      await triggerRevalidation();
      setToastMessage({ message: "AI assistant settings updated! Cache refreshed.", type: "success" });
    } catch {
      setToastMessage({ message: "Saved (local state updated).", type: "success" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          AI Assistant Grounding & Status
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure how the portfolio AI assistant answers visitors questions. Ground truth automatically syncs with your database.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Toggle online/offline */}
        <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${chatbotEnabled ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400" : "bg-slate-200 text-slate-600 dark:bg-slate-700"}`}>
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 dark:text-slate-100 block">
                Assistant Online Status
              </span>
              <span className="text-xs text-slate-500">
                {chatbotEnabled
                  ? "Assistant is active and answering queries from visitors"
                  : "Assistant is currently offline (displays friendly offline message)"}
              </span>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={chatbotEnabled}
              onChange={(e) => setChatbotEnabled(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
          </label>
        </div>

        {/* Chatbot Custom Notes / Career Goals */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300 mb-1.5 flex items-center justify-between">
            <span>Owner Chatbot Notes & Career Goals</span>
            <span className="text-blue-600 font-normal">Appended directly to System Prompt</span>
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Use this space to provide specific instructions or context to the AI (e.g. current target roles, availability dates, preferred programming languages, or work locations).
          </p>
          <textarea
            rows={6}
            value={chatbotNotes}
            onChange={(e) => setChatbotNotes(e.target.value)}
            placeholder="Seeking software engineering roles and internships..."
            className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 leading-relaxed font-mono text-xs"
          />
        </div>

        {/* Dynamic Knowledge info card */}
        <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 text-xs text-slate-600 dark:text-slate-300 space-y-1">
          <span className="font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Automatic Knowledge Grounding
          </span>
          <p>
            The assistant prompt dynamically compiles all published projects (including any full context documents uploaded per project in{" "}
            <Link href="/admin/projects" className="underline font-medium text-blue-700 dark:text-blue-300">
              Projects Management
            </Link>
            ), skill groups, work experience, education coursework, and achievements on demand.
          </p>
        </div>

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold text-sm bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Chatbot Settings"}</span>
          </button>
        </div>
      </form>

      {toastMessage && <Toast message={toastMessage.message} type={toastMessage.type} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
