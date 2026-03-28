'use client';

import { useState, useEffect } from 'react';
import { Clock, ChevronDown, ChevronUp, FileText, AlertTriangle, CheckSquare, Loader2, Download, Copy, Check } from 'lucide-react';
import { Toast, useToast } from '@/components/Toast';

interface Shift {
  id: number;
  worker_name: string;
  started_at: string;
  ended_at: string | null;
  summary: string | null;
  note_count: number;
  department?: string;
}

interface Note {
  id: number;
  content: string;
  type: string;
  is_done: number;
  created_at: string;
  photo_data?: string | null;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en', {
    weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function calcDuration(start: string, end: string | null) {
  if (!end) return 'ongoing';
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  const h = Math.floor(diffMs / 3600000);
  const m = Math.floor((diffMs % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function buildReportText(shift: Shift, notes: Note[]) {
  const lines: string[] = [
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `SHIFT REPORT — ${shift.worker_name}`,
    `Date: ${formatDate(shift.started_at)}`,
    `Duration: ${calcDuration(shift.started_at, shift.ended_at)}`,
    shift.department ? `Department: ${shift.department}` : '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '',
  ].filter(Boolean);

  if (shift.summary) {
    lines.push('HANDOFF SUMMARY:');
    lines.push(shift.summary);
    lines.push('');
  }

  if (notes.length > 0) {
    lines.push('NOTES:');
    for (const note of notes) {
      const prefix = note.type === 'urgent' ? '🚨' : note.type === 'task' ? '☐' : '•';
      const done = note.is_done ? ' ✓' : '';
      const time = new Date(note.created_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
      lines.push(`${prefix} [${time}] ${note.content}${done}`);
    }
  }

  lines.push('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  return lines.join('\n');
}

export default function HistoryPage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, Note[]>>({});
  const [loadingNotes, setLoadingNotes] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    fetch('/api/shifts?history=true')
      .then(r => r.json())
      .then(data => setShifts(data.shifts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function toggleExpand(shiftId: number) {
    if (expanded === shiftId) { setExpanded(null); return; }
    setExpanded(shiftId);
    if (!notes[shiftId]) {
      setLoadingNotes(shiftId);
      try {
        const res = await fetch(`/api/notes?shiftId=${shiftId}`);
        const data = await res.json();
        setNotes(prev => ({ ...prev, [shiftId]: data.notes || [] }));
      } catch {}
      finally { setLoadingNotes(null); }
    }
  }

  async function ensureNotes(shiftId: number): Promise<Note[]> {
    if (notes[shiftId]) return notes[shiftId];
    const res = await fetch(`/api/notes?shiftId=${shiftId}`);
    const data = await res.json();
    const shiftNotes = data.notes || [];
    setNotes(prev => ({ ...prev, [shiftId]: shiftNotes }));
    return shiftNotes;
  }

  async function downloadReport(shift: Shift) {
    const shiftNotes = await ensureNotes(shift.id);
    const text = buildReportText(shift, shiftNotes);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shift-report-${shift.worker_name.toLowerCase().replace(/\s+/g, '-')}-${shift.started_at.split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Report downloaded', 'success');
  }

  async function copyReport(shift: Shift) {
    const shiftNotes = await ensureNotes(shift.id);
    const text = buildReportText(shift, shiftNotes);
    await navigator.clipboard.writeText(text);
    setCopied(shift.id);
    addToast('Report copied to clipboard', 'success');
    setTimeout(() => setCopied(null), 2000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Toast toasts={toasts} onRemove={removeToast} />
      <div className="max-w-lg mx-auto px-4 py-6">
        <h1 className="text-2xl font-black mb-6">Shift History</h1>

        {shifts.length === 0 && (
          <div className="text-center py-16 text-gray-600">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No completed shifts yet</p>
            <p className="text-sm mt-1 text-gray-700">Your shift history will appear here</p>
          </div>
        )}

        <div className="space-y-3">
          {shifts.map(shift => (
            <div key={shift.id} className="bg-[#1a1a1a] border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition">
              <div className="flex items-center">
                <button
                  onClick={() => toggleExpand(shift.id)}
                  className="flex-1 p-4 text-left flex items-center justify-between hover:bg-white/[0.02] transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold">{shift.worker_name}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${shift.ended_at ? 'bg-gray-500/20 text-gray-400' : 'bg-green-500/20 text-green-400'}`}>
                        {shift.ended_at ? 'completed' : 'active'}
                      </span>
                      {shift.department && shift.department !== 'All' && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">{shift.department}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(shift.started_at)}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                      <span>⏱ {calcDuration(shift.started_at, shift.ended_at)}</span>
                      <span>📝 {shift.note_count} notes</span>
                    </div>
                  </div>
                  {expanded === shift.id ? <ChevronUp className="w-5 h-5 text-gray-500 shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-500 shrink-0" />}
                </button>

                {/* Export buttons */}
                {shift.ended_at && (
                  <div className="flex items-center gap-1 pr-3">
                    <button
                      onClick={() => copyReport(shift)}
                      title="Copy to clipboard"
                      className="p-2 text-gray-600 hover:text-gray-300 transition rounded-lg hover:bg-white/5"
                    >
                      {copied === shift.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => downloadReport(shift)}
                      title="Download report"
                      className="p-2 text-gray-600 hover:text-gray-300 transition rounded-lg hover:bg-white/5"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {expanded === shift.id && (
                <div className="border-t border-white/5 p-4 space-y-3">
                  {shift.summary && (
                    <div className="bg-white/5 rounded-xl p-3">
                      <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">Handoff Summary</p>
                      <p className="text-sm text-gray-300 whitespace-pre-wrap">{shift.summary}</p>
                    </div>
                  )}

                  {loadingNotes === shift.id ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-5 h-5 text-pink-500 animate-spin" />
                    </div>
                  ) : notes[shift.id]?.length > 0 ? (
                    <div>
                      <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">All Notes</p>
                      <div className="space-y-2">
                        {notes[shift.id].map(note => (
                          <div
                            key={note.id}
                            className={`flex items-start gap-2 p-2.5 rounded-lg text-sm ${
                              note.type === 'urgent' ? 'bg-red-500/10 text-red-300' :
                              note.type === 'task' ? 'bg-blue-500/10 text-blue-300' :
                              'bg-white/5 text-gray-300'
                            } ${note.is_done ? 'opacity-50' : ''}`}
                          >
                            {note.type === 'urgent' ? <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" /> :
                             note.type === 'task' ? <CheckSquare className="w-4 h-4 shrink-0 mt-0.5" /> :
                             <FileText className="w-4 h-4 shrink-0 mt-0.5 text-gray-500" />}
                            <div className="flex-1">
                              <span className={note.is_done ? 'line-through' : ''}>{note.content}</span>
                              {note.photo_data && (
                                <img src={note.photo_data} alt="Attachment" className="mt-1.5 rounded-lg max-w-[160px] max-h-[120px] object-cover border border-white/10" />
                              )}
                            </div>
                            {note.is_done ? <span className="ml-auto text-xs text-green-500 shrink-0">✓ done</span> : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">No notes for this shift.</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
