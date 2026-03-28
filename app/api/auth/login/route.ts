import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import db from '@/lib/db';

export async function POST(request: Request) {
  const { businessCode, userId, pin } = await request.json();

  const business = db.prepare('SELECT id FROM businesses WHERE code = ?').get(businessCode) as { id: number } | undefined;
  if (!business) {
    return NextResponse.json({ error: 'Invalid business code' }, { status: 401 });
  }

  const user = db.prepare('SELECT id, name, role, pin FROM users WHERE id = ? AND business_id = ?').get(userId, business.id) as {
    id: number; name: string; role: string; pin: string;
  } | undefined;

  if (!user || user.pin !== String(pin)) {
    return NextResponse.json({ error: 'Wrong PIN. Try again.' }, { status: 401 });
  }

  const session = await getSession();
  session.userId = user.id;
  session.businessId = business.id;
  session.name = user.name;
  session.role = user.role;
  await session.save();

  return NextResponse.json({ ok: true });
}
