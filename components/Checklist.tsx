'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, Circle, Loader2 } from 'lucide-react';

interface ChecklistItem {
  id: number;
  text: string;
  type: string;
  department: string;
}

interface ChecklistProps {
  shiftId: number;
  type: 'opening' | 'closing';
  department: string;
  onComplete: () => void;
}

export function Checklist({ shiftId, type, department, onComplete }: ChecklistProps) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/checklist?type=${type}&department=${encodeURIComponent(department)}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items || []);
        const done = new Set<number>((data.completions || []).map((c: { item_id: number }) => c.item_id));
        setCompleted(done);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [type, department]);

  async function toggleItem(itemId: number) {
    if (completed.has(itemId)) return;
    setSaving(itemId);
    try {
      await fetch(`/api/checklist/${itemId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId }),
      });
      setCompleted((prev) => { const next = new Set(Array.from(prev)); next.add(itemId); return next; });
    } catch {}
    setSaving(null);
  }

  if (loading) return <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 text-pink-500 animate-spin" /></div>;
  if (items.length === 0) return null;

  const allDone = items.every((i) => completed.has(i.id));

  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-5 mb-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-lg capitalize">{type} Checklist</h3>
        <span className="text-xs text-gray-500">{completed.size}/{items.length}</span>
      </div>
      <div className="space-y-2">
        {items.map((item) => {
          const done = completed.has(item.id);
          return (
            <button
              key={item.id}
              onClick={() => !done && toggleItem(item.id)}
              disabled={done || saving === item.id}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition ${
                done
                  ? 'bg-green-500/10 border-green-500/20 opacity-70'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 active:scale-[0.98]'
              }`}
            >
              {saving === item.id ? (
                <Loader2 className="w-5 h-5 text-pink-500 animate-spin shrink-0" />
              ) : done ? (
                <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-gray-600 shrink-0" />
              )}
              <span className={`text-sm ${done ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                {item.text}
              </span>
              {item.department !== 'all' && (
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 shrink-0">
                  {item.department}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {allDone && (
        <button
          onClick={onComplete}
          className="mt-4 w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-3 rounded-xl font-bold transition hover:opacity-90"
        >
          {type === 'opening' ? 'Start Shift →' : 'Complete Checklist →'}
        </button>
      )}
    </div>
  );
}
