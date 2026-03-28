'use client';

import { useEffect, useState } from 'react';

interface Template {
  id: number;
  label: string;
  content: string;
  emoji: string;
}

interface TemplateChipsProps {
  onSelect: (content: string) => void;
}

export function TemplateChips({ onSelect }: TemplateChipsProps) {
  const [templates, setTemplates] = useState<Template[]>([]);

  useEffect(() => {
    fetch('/api/templates')
      .then((r) => r.json())
      .then((data) => setTemplates(data.templates || []))
      .catch(() => {});
  }, []);

  if (templates.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-3">
      {templates.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onSelect(t.content)}
          className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-xs text-gray-300 transition active:scale-95"
        >
          <span>{t.emoji}</span>
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}
