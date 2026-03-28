import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { businessName, businessType, managerName, code, pin } = await request.json();

    if (!businessName || !businessType || !managerName || !code || !pin) {
      return NextResponse.json({ error: 'All fields required' }, { status: 400 });
    }

    const normalizedCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (normalizedCode.length < 4 || normalizedCode.length > 20) {
      return NextResponse.json({ error: 'Code must be 4-20 alphanumeric characters' }, { status: 400 });
    }

    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      return NextResponse.json({ error: 'PIN must be 4 digits' }, { status: 400 });
    }

    const existing = db.prepare('SELECT id FROM businesses WHERE code = ?').get(normalizedCode);
    if (existing) {
      return NextResponse.json({ error: 'That code is already taken. Choose another.' }, { status: 409 });
    }

    const biz = db.prepare('INSERT INTO businesses (name, code, type) VALUES (?, ?, ?)').run(businessName, normalizedCode, businessType);
    db.prepare('INSERT INTO users (business_id, name, pin, role, department) VALUES (?, ?, ?, ?, ?)').run(biz.lastInsertRowid, managerName, pin, 'manager', 'All');

    // Add default templates
    const templates = [
      { label: 'Equipment Issue', content: 'Equipment malfunction: [describe issue]', emoji: '🔧' },
      { label: 'Low Stock', content: 'Low stock alert: [item] is running low', emoji: '📦' },
      { label: 'Customer Complaint', content: 'Customer complaint: [describe issue]', emoji: '👤' },
      { label: 'Maintenance Needed', content: 'Maintenance required: [location/item]', emoji: '🔨' },
      { label: 'Safety Issue', content: 'Safety concern: [describe]', emoji: '⚠️' },
    ];
    const insertTemplate = db.prepare('INSERT INTO note_templates (business_id, label, content, emoji, position) VALUES (?, ?, ?, ?, ?)');
    templates.forEach((t, i) => insertTemplate.run(biz.lastInsertRowid, t.label, t.content, t.emoji, i));

    return NextResponse.json({ ok: true, code: normalizedCode });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
