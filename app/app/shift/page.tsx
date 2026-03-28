'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText, AlertTriangle, CheckSquare, Send, CheckCircle, Clock, Loader2, X, Camera,
} from 'lucide-react';
import { PhotoCapture } from '@/components/PhotoCapture';
import { TemplateChips } from '@/components/TemplateChips';
import { Toast, useToast } from '@/components/Toast';

interface Note {
  id: number;
  content: string;
  type: string;
  is_done: number;
  created_at: string;
  photo_data?: string | null;
}

interface Shift {
  id: number;
  started_at: string;
  ended_at: string | null;
  summary: string | null;
  department: string;
}

function formatDuration(startedAt: string) {
  const start = new Date(startedAt);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
}

type NoteType = 'text' | 'urgent' | 'task';

const MOOD_EMOJIS = ['😫', '😟', '😐', '🙂', '😊'];

export default function ShiftPage() {
  const router = useRouter();
  const [shift, setShift] = useState<Shift | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState('');
  const [noteType, setNoteType] = useState<NoteType>('text');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [duration, setDuration] = useState('');
  const [showHandoff, setShowHandoff] = useState(false);
  const [moodStep, setMoodStep] = useState(true);
  const [mood, setMood] = useState<number | null>(null);
  const [summary, setSummary] = useState('');
  const [ending, setEnding] = useState(false);
  const [done, setDone] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  const { toasts, addToast, removeToast } = useToast();
  const eventSourceRef = useRef<EventSource | null>(null);
  const currentUserRef = useRef<string>('');

  const fetchShift = useCallback(async () => {
    try {
      const [shiftRes, meRes] = await Promise.all([
        fetch('/api/shifts'),
        fetch('/api/me'),
      ]);
      const shiftData = await shiftRes.json();
      const meData = await meRes.json();
      currentUserRef.current = meData.name || '';

      if (!shiftData.activeShift) {
        router.push('/app');
        return;
      }
      setShift(shiftData.activeShift);

      const notesRes = await fetch(`/api/notes?shiftId=${shiftData.activeShift.id}`);
      const notesData = await notesRes.json();
      setNotes(notesData.notes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchShift();
  }, [fetchShift]);

  // SSE for real-time updates
  useEffect(() => {
    const es = new EventSource('/api/events');
    eventSourceRef.current = es;

    es.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === 'new_note' && data.worker !== currentUserRef.current) {
        addToast(`New note added by ${data.worker}`, 'success');
        if (shift) {
          fetch(`/api/notes?shiftId=${shift.id}`)
            .then(r => r.json())
            .then(d => setNotes(d.notes || []))
            .catch(() => {});
        }
      }
    };

    es.onerror = () => { es.close(); };

    return () => { es.close(); };
  }, [shift?.id]);

  useEffect(() => {
    if (!shift) return;
    const timer = setInterval(() => {
      setDuration(formatDuration(shift.started_at));
    }, 1000);
    setDuration(formatDuration(shift.started_at));
    return () => clearInterval(timer);
  }, [shift]);

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !shift) return;
    setSubmitting(true);

    const optimisticNote: Note = {
      id: -Date.now(),
      content: content.trim(),
      type: noteType,
      is_done: 0,
      created_at: new Date().toISOString(),
      photo_data: photo,
    };
    setNotes(prev => [optimisticNote, ...prev]);
    const savedContent = content.trim();
    const savedPhoto = photo;
    setContent('');
    setPhoto(null);

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shiftId: shift.id, content: savedContent, type: noteType, photo_data: savedPhoto }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotes(prev => prev.map(n => n.id === optimisticNote.id ? data.note : n));
        addToast('Note added ✓', 'success');
      } else {
        setNotes(prev => prev.filter(n => n.id !== optimisticNote.id));
        addToast('Error saving note, try again', 'error');
      }
    } catch {
      setNotes(prev => prev.filter(n => n.id !== optimisticNote.id));
      addToast('Error saving note, try again', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleDone(note: Note) {
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_done: note.is_done ? 0 : 1 }),
      });
      if (res.ok) {
        setNotes(prev => prev.map(n => n.id === note.id ? { ...n, is_done: n.is_done ? 0 : 1 } : n));
      }
    } catch {}
  }

  function openHandoff() {
    const urgent = notes.filter(n => n.type === 'urgent');
    const tasks = notes.filter(n => n.type === 'task' && !n.is_done);
    const regular = notes.filter(n => n.type === 'text');

    let auto = '';
    if (urgent.length > 0) auto += `🚨 URGENT:\n${urgent.map(n => `- ${n.content}`).join('\n')}\n\n`;
    if (tasks.length > 0) auto += `✅ Pending tasks:\n${tasks.map(n => `- ${n.content}`).join('\n')}\n\n`;
    if (regular.length > 0) auto += `📝 Notes:\n${regular.map(n => `- ${n.content}`).join('\n')}`;
    if (!auto) auto = 'Quiet shift. No major issues.';
    setSummary(auto.trim());
    setMoodStep(true);
    setMood(null);
    setShowHandoff(true);
  }

  async function endShift() {
    if (!shift) return;
    setEnding(true);
    try {
      const body: Record<string, unknown> = { summary, ended_at: new Date().toISOString() };
      if (mood !== null) body.mood = mood;

      const res = await fetch(`/api/shifts/${shift.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setDone(true);
        setTimeout(() => router.push('/app'), 2500);
      } else {
        addToast('Error ending shift, try again', 'error');
      }
    } catch {
      addToast('Error ending shift, try again', 'error');
    } finally {
      setEnding(false);
    }
  }

  const typeButtons: { type: NoteType; label: string; icon: React.ReactNode; color: string }[] = [
    { type: 'text', label: 'Normal', icon: <FileText className="w-4 h-4" />, color: 'text-gray-300' },
    { type: 'urgent', label: 'Urgent', icon: <AlertTriangle className="w-4 h-4" />, color: 'text-red-400' },
    { type: 'task', label: 'Task', icon: <CheckSquare className="w-4 h-4" />, color: 'text-blue-400' },
  ];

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
      <div className="max-w-lg mx-auto px-4 py-4 pb-32">
        {/* Shift header */}
        <div className="bg-[#1a1a1a] rounded-2xl p-5 border border-white/5 mb-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-green-400 mb-1">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-sm font-semibold">Active Shift</span>
                {shift?.department && shift.department !== 'All' && (
                  <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">{shift.department}</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-3xl font-black">
                <Clock className="w-6 h-6 text-gray-500" />
                {duration}
              </div>
              {shift && <p className="text-gray-500 text-sm mt-1">Started at {formatTime(shift.started_at)}</p>}
            </div>
            <button
              onClick={openHandoff}
              className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm font-semibold transition"
            >
              End Shift
            </button>
          </div>
        </div>

        {/* Add note form */}
        <form onSubmit={addNote} className="bg-[#1a1a1a] rounded-2xl p-4 border border-white/5 mb-5">
          <div className="flex gap-2 mb-3">
            {typeButtons.map(btn => (
              <button
                key={btn.type}
                type="button"
                onClick={() => setNoteType(btn.type)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  noteType === btn.type
                    ? 'bg-white/10 border border-white/20'
                    : 'text-gray-500 hover:text-gray-300'
                } ${btn.color}`}
              >
                {btn.icon}
                {btn.label}
              </button>
            ))}
          </div>

          <TemplateChips onSelect={(text) => setContent(text)} />

          <div className="flex gap-2">
            <input
              type="text"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder={
                noteType === 'urgent' ? 'What needs immediate attention?' :
                noteType === 'task' ? 'What needs to be done?' :
                'What happened?'
              }
              className="flex-1 bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm"
            />
            <PhotoCapture onCapture={setPhoto} preview={photo} />
            <button
              type="submit"
              disabled={!content.trim() || submitting}
              className="bg-gradient-to-r from-pink-500 to-purple-600 text-white p-3 rounded-xl disabled:opacity-50 hover:opacity-90 transition active:scale-95"
            >
              {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </div>
        </form>

        {/* Notes list */}
        <div className="space-y-2">
          {notes.length === 0 && (
            <div className="text-center py-12 text-gray-600">
              <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No notes yet</p>
              <p className="text-sm mt-1">Start logging what happens during your shift</p>
            </div>
          )}
          {notes.map(note => (
            <div
              key={note.id}
              className={`rounded-xl p-4 border transition animate-fade-in ${
                note.type === 'urgent'
                  ? 'bg-red-500/10 border-red-500/30'
                  : note.type === 'task'
                  ? 'bg-blue-500/10 border-blue-500/20'
                  : 'bg-[#1a1a1a] border-white/5'
              } ${note.is_done ? 'opacity-50' : ''} ${note.id < 0 ? 'opacity-70' : ''}`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  {note.type === 'urgent' ? (
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
                  ) : note.type === 'task' ? (
                    <CheckSquare className="w-4 h-4 text-blue-400 shrink-0" />
                  ) : (
                    <FileText className="w-4 h-4 text-gray-500 shrink-0" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${note.is_done ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                    {note.content}
                  </p>
                  {note.photo_data && (
                    <img
                      src={note.photo_data}
                      alt="Attachment"
                      className="mt-2 rounded-lg max-w-[200px] max-h-[150px] object-cover cursor-pointer border border-white/10"
                      onClick={() => setExpandedPhoto(note.photo_data!)}
                    />
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-600">{formatTime(note.created_at)}</span>
                    {note.type === 'task' && note.id > 0 && (
                      <button
                        onClick={() => toggleDone(note)}
                        className={`text-xs px-2 py-1 rounded-lg transition ${
                          note.is_done
                            ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                            : 'bg-white/10 text-gray-400 hover:bg-white/20'
                        }`}
                      >
                        {note.is_done ? '✓ Done' : 'Mark done'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Photo expanded view */}
      {expandedPhoto && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setExpandedPhoto(null)}>
          <img src={expandedPhoto} alt="Full size" className="max-w-full max-h-full rounded-xl" />
          <button className="absolute top-4 right-4 text-white bg-white/10 p-2 rounded-full" onClick={() => setExpandedPhoto(null)}>
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Fixed end shift button */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f0f0f] to-transparent pointer-events-none">
        <div className="max-w-lg mx-auto pointer-events-auto">
          <button
            onClick={openHandoff}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-4 rounded-xl font-bold text-lg transition active:scale-[0.98]"
          >
            End Shift &amp; Handoff →
          </button>
        </div>
      </div>

      {/* Handoff Modal */}
      {showHandoff && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-2xl border border-white/10 w-full max-w-lg">
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              <h2 className="text-xl font-black">
                {done ? 'Shift Handed Off!' : moodStep ? 'How was your shift?' : 'Shift Handoff'}
              </h2>
              {!done && (
                <button onClick={() => setShowHandoff(false)} className="text-gray-500 hover:text-white transition">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {done ? (
              <div className="p-8 text-center">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-2xl font-black mb-2">Shift handed off!</h3>
                <p className="text-gray-400">Next team will see this. Redirecting...</p>
              </div>
            ) : moodStep ? (
              <div className="p-5 space-y-6">
                <p className="text-gray-400 text-sm text-center">Rate your shift so the team can track wellbeing over time.</p>
                <div className="flex justify-center gap-3">
                  {MOOD_EMOJIS.map((emoji, idx) => {
                    const value = idx + 1;
                    return (
                      <button
                        key={value}
                        onClick={() => setMood(value)}
                        className={`text-4xl p-3 rounded-2xl transition hover:scale-110 active:scale-95 ${
                          mood === value ? 'bg-white/20 ring-2 ring-pink-500' : 'bg-white/5 hover:bg-white/10'
                        }`}
                        title={`${value}/5`}
                      >
                        {emoji}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => { setMood(null); setMoodStep(false); }}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-gray-400 py-3 rounded-xl font-semibold transition text-sm"
                  >
                    Skip
                  </button>
                  <button
                    onClick={() => setMoodStep(false)}
                    disabled={mood === null}
                    className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white py-3 rounded-xl font-bold transition disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4">
                {mood !== null && (
                  <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2.5">
                    <span className="text-2xl">{MOOD_EMOJIS[mood - 1]}</span>
                    <span className="text-sm text-gray-400">Mood: {mood}/5</span>
                  </div>
                )}
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Summary for next shift</label>
                  <textarea
                    value={summary}
                    onChange={e => setSummary(e.target.value)}
                    rows={8}
                    className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-pink-500 transition resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowHandoff(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 py-3 rounded-xl font-semibold transition"
                  >
                    Keep Working
                  </button>
                  <button
                    onClick={endShift}
                    disabled={ending}
                    className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white py-3 rounded-xl font-bold transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {ending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Hand Off to Next Shift →'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
