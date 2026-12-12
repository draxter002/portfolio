import React from "react";
import { Sparkles } from "lucide-react";

interface SuggestedQuestionsProps {
  onSelectQuestion: (question: string) => void;
}

export function SuggestedQuestions({ onSelectQuestion }: SuggestedQuestionsProps) {
  const suggestions = [
    "What has Agnik built?",
    "What's his tech stack?",
    "Tell me about LeetRevision",
    "Is he open to internships?",
    "Summarize his resume",
  ];

  return (
    <div className="space-y-3 py-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-blue-500" />
        <span>Suggested questions:</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelectQuestion(suggestion)}
            className="text-left text-xs font-medium px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 transition-all focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
