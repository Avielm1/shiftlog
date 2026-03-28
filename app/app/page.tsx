'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Play, Clock, FileText, AlertTriangle, CheckSquare, History, Loader2, CheckCircle } from 'lucide-react';

interface Shift {
  id: number;
  user_id: number;
  worker_name: string;
  started_at: string;
  ended_at: string | null;
  summary: string | null;
  note_count: number;
}

interface Note {
  id: number;
  content: string;
  type: string;
  is_done: number;
  created_at: string;
}

interface HandoffData {
  handoff: { id: number; worker_name: string; ended_at: string; summary: string | null } | null;
  acknowledged: boolean;
  notes: Note[];
}

function formatDuration(startedAt: string) {
  const start = new Date(startedAt);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatTimeAgo(dateStr: string) {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  if (hours > 23) return `${Math.floor(hours / 24)}d ago`;
  if (hours > 0) return `${hours}h ${minutes}m ago`;
  return `${minutes}m ago`;
}

export default function DashboardPage() {
  const router = useRouter();
  const [activeShift, setActiveShift] = useState<Shift | null>(null);
  const [lastShift, setLastShift] = useState<Shift | null>(null);
  const [lastNotes, setLastNotes] = useState<Note[]>([]);
  const [handoffData, setHandoffData] = useState<HandoffData | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [acknowledging, setAcknowledging] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const [shiftsRes, handoffRes] = await Promise.all([
        fetch('/api/shifts'),
        fetch('/api/shifts/latest-handoff'),
      ]);
      const data = await shiftsRes.json();
      const handoff = await handoffRes.json();

      if (data.activeShift) setActiveShift(data.activeShift);
      if (data.lastShift) {
        setLastShift(data.lastShift);
        const notesRes = await fetch(`/api/notes?shiftId=${data.lastShift.id}`);
        const notesData = await notesRes.json();
        setLastNotes(notesData.notes?.slice(0, 5) || []);
      }
      setHandoffData(handoff);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function acknowledge() {
    if (!handoffData?.handoff) return;
    setAcknowledging(true);
    try {
      await fetch(`/api/shifts/${handoffData.handoff.id}/acknowledge`, { method: 'POST' });
      setHandoffData(prev => prev ? { ...prev, acknowledged: true } : prev);
    } catch (err) {
      console.error(err);
    } finally {
      setAcknowledging(false);
    }
  }

  async function startShift() {
    setStarting(true);
    try {
      const res = await fetch('/api/shifts', { method: 'POST' });
      if (res.ok) router.push('/app/shift');
    } catch (err) {
      console.error(err);
    } finally {
      setStarting(false);
    }
  }

  const noteTypeIcon = (type: string) => {
    if (type === 'urgent') return <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />;
    if (type === 'task') return <CheckSquare className="w-4 h-4 text-blue-400 shrink-0" />;
    return <FileText className="w-4 h-4 text-gray-400 shrink-0" />;
  };

  const hasUnreadHandoff = handoffData?.handoff && !handoffData.acknowledged && handoffData.notes.length > 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      {/* Handoff acknowledgment banner */}
      {hasUnreadHandoff && handoffData && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-amber-400 mb-3">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-bold">Handoff from {handoffData.handoff!.worker_name} — {formatTimeAgo(handoffData.handoff!.ended_at)}</span>
          </div>
          <div className="space-y-2 mb-4">
            {handoffData.notes.map(note => (
              <div
                key={note.id}
                className={`flex items-start gap-2 text-sm p-2.5 rounded-lg ${
                  note.type === 'urgent' ? 'bg-red-500/10 text-red-300' : 'bg-white/5 text-gray-300'
                } ${note.is_done ? 'opacity-50' : ''}`}
              >
                {noteTypeIcon(note.type)}
                <span className={note.is_done ? 'line-through' : ''}>{note.content}</span>
              </div>
            ))}
          </div>
          <button
            onClick={acknowledge}
            disabled={acknowledging}
            className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-black font-bold py-3 rounded-xl transition disabled:opacity-50"
          >
            {acknowledging ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Got it — I read this
              </>
            )}
          </button>
        </div>
      )}

      {/* Active shift banner */}
      {activeShift && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-green-400 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-semibold">Active Shift</span>
          </div>
          <p className="text-white font-bold text-lg">
            You&apos;re on shift — {formatDuration(activeShift.started_at)}
          </p>
          <p className="text-gray-400 text-sm">Started at {formatTime(activeShift.started_at)}</p>
          <Link
            href="/app/shift"
            className="mt-4 inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl font-bold transition"
          >
            Continue Shift →
          </Link>
        </div>
      )}

      {/* Start Shift */}
      {!activeShift && (
        <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-white/5">
          <h2 className="text-xl font-bold mb-1">Ready to start?</h2>
          <p className="text-gray-400 text-sm mb-5">Begin logging your shift activities</p>
          {hasUnreadHandoff ? (
            <div className="w-full bg-white/5 border border-white/10 text-gray-500 py-5 rounded-xl font-bold text-base text-center cursor-not-allowed">
              Read the handoff above first
            </div>
          ) : (
            <button
              onClick={startShift}
              disabled={starting}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white py-5 rounded-xl font-bold text-xl flex items-center justify-center gap-3 disabled:opacity-50 transition active:scale-[0.98]"
            >
              {starting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Play className="w-6 h-6 fill-white" />
                  Start My Shift
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Last shift summary */}
      {lastShift && (
        <div className="bg-[#1a1a1a] rounded-2xl p-5 border border-white/5">
          <div className="flex items-center gap-2 text-gray-400 mb-3">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-semibold">Last Shift Handoff</span>
          </div>
          <p className="text-sm text-gray-500 mb-1">
            {formatDate(lastShift.started_at)} · by {lastShift.worker_name}
          </p>
          {lastShift.summary && (
            <p className="text-gray-300 text-sm leading-relaxed mt-3 bg-white/5 rounded-lg p-3">
              {lastShift.summary}
            </p>
          )}
          {lastNotes.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs text-gray-600 uppercase tracking-wider">Notes from last shift</p>
              {lastNotes.map(note => (
                <div
                  key={note.id}
                  className={`flex items-start gap-2 text-sm p-2.5 rounded-lg ${
                    note.type === 'urgent' ? 'bg-red-500/10 text-red-300' : 'bg-white/5 text-gray-300'
                  } ${note.is_done ? 'opacity-50' : ''}`}
                >
                  {noteTypeIcon(note.type)}
                  <span className={note.is_done ? 'line-through' : ''}>{note.content}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!lastShift && !activeShift && (
        <div className="bg-[#1a1a1a] rounded-2xl p-5 border border-white/5 text-center">
          <FileText className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No previous shifts yet.</p>
          <p className="text-gray-600 text-sm">Start your first shift above!</p>
        </div>
      )}

      {/* History link */}
      <Link
        href="/app/history"
        className="flex items-center justify-between w-full bg-[#1a1a1a] hover:bg-[#222] border border-white/5 rounded-xl px-5 py-4 transition group"
      >
        <div className="flex items-center gap-3">
          <History className="w-5 h-5 text-purple-400" />
          <span className="font-semibold">View Shift History</span>
        </div>
        <span className="text-gray-600 group-hover:text-white transition">→</span>
      </Link>
    </div>
  );
}
