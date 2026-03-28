import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session.userId || session.role !== 'manager') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const bizId = session.businessId;
  const today = new Date().toISOString().split('T')[0];

  const activeShifts = (db.prepare('SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND ended_at IS NULL').get(bizId) as { count: number }).count;
  const totalNotesToday = (db.prepare(`SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND DATE(n.created_at) = ?`).get(bizId, today) as { count: number }).count;
  const urgentToday = (db.prepare(`SELECT COUNT(*) as count FROM notes n JOIN shifts s ON n.shift_id = s.id WHERE s.business_id = ? AND n.type = 'urgent' AND DATE(n.created_at) = ?`).get(bizId, today) as { count: number }).count;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const shiftsThisWeek = (db.prepare(`SELECT COUNT(*) as count FROM shifts WHERE business_id = ? AND started_at >= ? AND ended_at IS NOT NULL`).get(bizId, weekAgo.toISOString()) as { count: number }).count;

  // Notes per day last 7 days
  const notesPerDay = db.prepare(`
    SELECT DATE(n.created_at) as date, COUNT(*) as count
    FROM notes n JOIN shifts s ON n.shift_id = s.id
    WHERE s.business_id = ? AND n.created_at >= ?
    GROUP BY DATE(n.created_at) ORDER BY date ASC
  `).all(bizId, weekAgo.toISOString()) as Array<{ date: string; count: number }>;

  // Fill missing days
  const chartData: Array<{ date: string; count: number; label: string }> = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const found = notesPerDay.find((n) => n.date === dateStr);
    chartData.push({ date: dateStr, count: found?.count || 0, label: d.toLocaleDateString('en', { weekday: 'short' }) });
  }

  return NextResponse.json({ activeShifts, totalNotesToday, urgentToday, shiftsThisWeek, chartData });
}
