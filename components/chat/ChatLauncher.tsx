"use client";

import React from "react";
import { MessageSquareText, Sparkles, X } from "lucide-react";

interface ChatLauncherProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function ChatLauncher({ isOpen, onToggle }: ChatLauncherProps) {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <button
        type="button"
        onClick={onToggle}
        className={`relative inline-flex items-center justify-center w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 focus-visible:ring-4 focus-visible:ring-blue-500/50 focus-visible:outline-none active:scale-95 ${
          isOpen
            ? "bg-slate-800 text-white hover:bg-slate-700"
            : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
        aria-label={isOpen ? "Close AI Chat Assistant" : "Open AI Chat Assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <>
            <MessageSquareText className="w-6 h-6" />
            {/* Sparkle Notification Badge */}
            <span
              className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
              aria-hidden="true"
            >
              <Sparkles className="w-2.5 h-2.5 text-white" />
            </span>
          </>
        )}
      </button>
    </div>
  );
}
