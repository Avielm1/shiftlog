'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Loader2, CheckSquare, FileText } from 'lucide-react';
import { useToast, Toast } from '@/components/Toast';

interface ChecklistItem {
  id: number;
  text: string;
  type: string;
  department: string;
}

interface Template {
  id: number;
  label: string;
  content: string;
  emoji: string;
}

export default function ManagerSettingsPage() {
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast, removeToast } = useToast();

  const [newItem, setNewItem] = useState({ text: '', type: 'opening', department: 'all' });
  const [newTemplate, setNewTemplate] = useState({ label: '', content: '', emoji: '📝' });
  const [addingItem, setAddingItem] = useState(false);
  const [addingTemplate, setAddingTemplate] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/checklist?type=opening').then(r => r.json()),
      fetch('/api/templates').then(r => r.json()),
    ]).then(([cl, tpl]) => {
      // Fetch both opening and closing
      return Promise.all([
        fetch('/api/checklist?type=opening').then(r => r.json()),
        fetch('/api/checklist?type=closing').then(r => r.json()),
        Promise.resolve(tpl),
      ]);
    }).then(([opening, closing, tpl]) => {
      setChecklistItems([...(opening.items || []), ...(closing.items || [])]);
      setTemplates(tpl.templates || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  async function addChecklistItem() {
    if (!newItem.text) return;
    setAddingItem(true);
    try {
      const res = await fetch('/api/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      const data = await res.json();
      if (res.ok) {
        setChecklistItems(prev => [...prev, data.item]);
        setNewItem({ text: '', type: 'opening', department: 'all' });
        addToast('Checklist item added', 'success');
      }
    } catch { addToast('Failed to add item', 'error'); }
    setAddingItem(false);
  }

  async function deleteChecklistItem(id: number) {
    try {
      const res = await fetch(`/api/checklist/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setChecklistItems(prev => prev.filter(i => i.id !== id));
        addToast('Item removed', 'success');
      }
    } catch { addToast('Failed to delete', 'error'); }
  }

  async function addTemplate() {
    if (!newTemplate.label || !newTemplate.content) return;
    setAddingTemplate(true);
    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTemplate),
      });
      const data = await res.json();
      if (res.ok) {
        setTemplates(prev => [...prev, data.template]);
        setNewTemplate({ label: '', content: '', emoji: '📝' });
        addToast('Template added', 'success');
      }
    } catch { addToast('Failed to add template', 'error'); }
    setAddingTemplate(false);
  }

  async function deleteTemplate(id: number) {
    try {
      const res = await fetch(`/api/templates/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTemplates(prev => prev.filter(t => t.id !== id));
        addToast('Template removed', 'success');
      }
    } catch { addToast('Failed to delete', 'error'); }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 text-pink-500 animate-spin" /></div>;
  }

  return (
    <>
      <Toast toasts={toasts} onRemove={removeToast} />
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-black mb-1">Settings</h1>
          <p className="text-gray-500 text-sm">Manage checklists and note templates</p>
        </div>

        {/* Checklists */}
        <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-blue-400" />
            Shift Checklists
          </h2>

          <div className="space-y-2 mb-4">
            {checklistItems.length === 0 && <p className="text-gray-600 text-sm">No checklist items yet.</p>}
            {checklistItems.map(item => (
              <div key={item.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${item.type === 'opening' ? 'bg-green-500/20 text-green-300' : 'bg-orange-500/20 text-orange-300'}`}>
                  {item.type}
                </span>
                <span className="flex-1 text-sm">{item.text}</span>
                {item.department !== 'all' && (
                  <span className="text-xs text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full shrink-0">{item.department}</span>
                )}
                <button onClick={() => deleteChecklistItem(item.id)} className="text-gray-600 hover:text-red-400 transition shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-4 space-y-3">
            <p className="text-sm text-gray-500 font-medium">Add checklist item</p>
            <input
              type="text"
              value={newItem.text}
              onChange={e => setNewItem(p => ({ ...p, text: e.target.value }))}
              placeholder="e.g., Check cash register"
              className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500"
            />
            <div className="flex gap-2">
              <select
                value={newItem.type}
                onChange={e => setNewItem(p => ({ ...p, type: e.target.value }))}
                className="flex-1 bg-[#111] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
              >
                <option value="opening">Opening</option>
                <option value="closing">Closing</option>
              </select>
              <input
                type="text"
                value={newItem.department}
                onChange={e => setNewItem(p => ({ ...p, department: e.target.value }))}
                placeholder="Department (or 'all')"
                className="flex-1 bg-[#111] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500"
              />
              <button
                onClick={addChecklistItem}
                disabled={!newItem.text || addingItem}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center gap-1.5 hover:opacity-90 transition"
              >
                {addingItem ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add
              </button>
            </div>
          </div>
        </div>

        {/* Templates */}
        <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5">
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-pink-400" />
            Note Templates
          </h2>

          <div className="flex flex-wrap gap-2 mb-4">
            {templates.length === 0 && <p className="text-gray-600 text-sm">No templates yet.</p>}
            {templates.map(t => (
              <div key={t.id} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 text-sm">
                <span>{t.emoji}</span>
                <span>{t.label}</span>
                <button onClick={() => deleteTemplate(t.id)} className="text-gray-600 hover:text-red-400 transition ml-1">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-4 space-y-3">
            <p className="text-sm text-gray-500 font-medium">Add template</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTemplate.emoji}
                onChange={e => setNewTemplate(p => ({ ...p, emoji: e.target.value }))}
                placeholder="emoji"
                className="w-16 bg-[#111] border border-white/10 rounded-xl px-3 py-2.5 text-center text-sm text-white focus:outline-none focus:border-pink-500"
              />
              <input
                type="text"
                value={newTemplate.label}
                onChange={e => setNewTemplate(p => ({ ...p, label: e.target.value }))}
                placeholder="Label (e.g., Equipment Issue)"
                className="flex-1 bg-[#111] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTemplate.content}
                onChange={e => setNewTemplate(p => ({ ...p, content: e.target.value }))}
                placeholder="Template text (e.g., Equipment malfunction: [describe])"
                className="flex-1 bg-[#111] border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500"
              />
              <button
                onClick={addTemplate}
                disabled={!newTemplate.label || !newTemplate.content || addingTemplate}
                className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center gap-1.5 hover:opacity-90 transition"
              >
                {addingTemplate ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
