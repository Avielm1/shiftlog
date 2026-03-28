'use client';

import { useState, useEffect } from 'react';
import { Users, Clock, AlertTriangle, TrendingUp, Activity, Settings } from 'lucide-react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

interface Stats {
  activeShifts: number;
  totalNotesToday: number;
  urgentToday: number;
  shiftsThisWeek: number;
  chartData: Array<{ date: string; count: number; label: string }>;
  avgMood: number | null;
  moodByDay: Array<{ date: string; avgMood: number | null; label: string }>;
}

interface ActiveShift {
  id: number;
  worker_name: string;
  started_at: string;
  department: string;
  note_count: number;
}

interface Worker {
  id: number;
  name: string;
  role: string;
  department: string;
  total_shifts: number;
  last_shift: string | null;
}

function formatTime(dateStr: string) {
  const now = new Date();
  const start = new Date(dateStr);
  const diffMs = now.getTime() - start.getTime();
  const h = Math.floor(diffMs / 3600000);
  const m = Math.floor((diffMs % 3600000) / 60000);
  if (h > 0) return `${h}h ${m}m ago`;
  return `${m}m ago`;
}

function formatDate(dateStr: string | null) {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleDateString('en', { month: 'short', day: 'numeric' });
}

export default function ManagerPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [activeShifts, setActiveShifts] = useState<ActiveShift[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/manager/stats').then(r => r.json()),
      fetch('/api/manager/active-shifts').then(r => r.json()),
      fetch('/api/manager/workers').then(r => r.json()),
    ]).then(([statsData, shiftsData, workersData]) => {
      setStats(statsData);
      setActiveShifts(shiftsData.shifts || []);
      setWorkers(workersData.workers || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    );
  }

  const maxCount = Math.max(...(stats?.chartData.map(d => d.count) || [1]), 1);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black">Manager Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Overview of your team's activity</p>
        </div>
        <Link
          href="/app/manager/settings"
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl text-sm transition"
        >
          <Settings className="w-4 h-4" />
          Settings
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Active Shifts', value: stats?.activeShifts ?? 0, icon: Activity, color: 'text-green-400', bg: 'bg-green-500/10' },
          { label: 'Notes Today', value: stats?.totalNotesToday ?? 0, icon: TrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Urgent Today', value: stats?.urgentToday ?? 0, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: 'Shifts This Week', value: stats?.shiftsThisWeek ?? 0, icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-4">
            <div className={`inline-flex p-2 rounded-xl ${bg} mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <div className="text-2xl font-black">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Bar chart - notes per day */}
        <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-pink-500" />
            Notes per Day (7 days)
          </h2>
          <div className="flex items-end gap-2 h-32">
            {stats?.chartData.map((day) => (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-600">{day.count > 0 ? day.count : ''}</span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-pink-500 to-purple-600 min-h-[4px] transition-all"
                  style={{ height: `${Math.max((day.count / maxCount) * 100, 4)}%` }}
                />
                <span className="text-xs text-gray-600">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Active shifts */}
        <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5">
          <h2 className="font-bold mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-400" />
            Active Shifts
          </h2>
          {activeShifts.length === 0 ? (
            <div className="text-center py-6 text-gray-600">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No active shifts</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeShifts.map(shift => (
                <div key={shift.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div>
                    <p className="font-semibold text-sm">{shift.worker_name}</p>
                    <p className="text-xs text-gray-500">{shift.department} · {formatTime(shift.started_at)}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">
                      {shift.note_count} notes
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mood trend */}
      <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5 mb-4">
        <h2 className="font-bold mb-1 flex items-center gap-2">
          <span className="text-lg">😊</span>
          Team Mood (7 days)
        </h2>
        {stats?.avgMood != null ? (
          <p className="text-sm text-gray-500 mb-4">
            Avg: {stats.avgMood.toFixed(1)}/5 — {['', '😫 Rough', '😟 Tough', '😐 Okay', '🙂 Good', '😊 Great'][Math.round(stats.avgMood)]}
          </p>
        ) : (
          <p className="text-sm text-gray-600 mb-4">No mood data yet</p>
        )}
        <div className="flex items-end gap-2 h-20">
          {stats?.moodByDay.map((day) => {
            const pct = day.avgMood != null ? (day.avgMood / 5) * 100 : 0;
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                {day.avgMood != null && (
                  <span className="text-xs text-gray-500">{day.avgMood.toFixed(1)}</span>
                )}
                <div
                  className={`w-full rounded-t-md min-h-[4px] transition-all ${
                    day.avgMood != null ? 'bg-gradient-to-t from-purple-500 to-pink-400' : 'bg-white/5'
                  }`}
                  style={{ height: `${Math.max(pct, 4)}%` }}
                />
                <span className="text-xs text-gray-600">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team members */}
      <div className="bg-[#1a1a1a] border border-white/5 rounded-2xl p-5">
        <h2 className="font-bold mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-purple-400" />
          Team Members
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-white/5">
                <th className="pb-2 pr-4 font-medium">Name</th>
                <th className="pb-2 pr-4 font-medium">Role</th>
                <th className="pb-2 pr-4 font-medium">Department</th>
                <th className="pb-2 pr-4 font-medium">Total Shifts</th>
                <th className="pb-2 font-medium">Last Shift</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {workers.map(w => (
                <tr key={w.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3 pr-4 font-semibold">{w.name}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${w.role === 'manager' ? 'bg-purple-500/20 text-purple-300' : 'bg-blue-500/20 text-blue-300'}`}>
                      {w.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-400">{w.department}</td>
                  <td className="py-3 pr-4 text-gray-300">{w.total_shifts}</td>
                  <td className="py-3 text-gray-500">{formatDate(w.last_shift)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
