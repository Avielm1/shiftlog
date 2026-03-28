'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ClipboardList, Loader2, CheckCircle } from 'lucide-react';

const BUSINESS_TYPES = ['Restaurant', 'Pharmacy', 'Hotel', 'Clinic', 'Retail', 'Other'];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    businessName: '',
    businessType: 'Restaurant',
    managerName: '',
    code: '',
    pin: '',
    confirmPin: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function setField(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }));
    setError('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.businessName || !form.managerName || !form.code || !form.pin) {
      setError('All fields are required');
      return;
    }
    if (form.pin !== form.confirmPin) {
      setError('PINs do not match');
      return;
    }
    if (form.pin.length !== 4 || !/^\d+$/.test(form.pin)) {
      setError('PIN must be exactly 4 digits');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        return;
      }
      setDone(true);
      setTimeout(() => router.push('/login'), 3000);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <ClipboardList className="w-8 h-8 text-pink-500" />
            <span className="text-2xl font-black">ShiftLog</span>
          </div>
          <h1 className="text-3xl font-black mb-2">Register your business</h1>
          <p className="text-gray-500 text-sm">Set up your team's shift handoff system in minutes</p>
        </div>

        {done ? (
          <div className="bg-[#1a1a1a] border border-green-500/30 rounded-2xl p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2">Business registered!</h2>
            <p className="text-gray-400 text-sm mb-1">Your business code is:</p>
            <p className="text-3xl font-black text-pink-500 mb-4">{form.code.toUpperCase()}</p>
            <p className="text-gray-500 text-sm">Redirecting to login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Business Name</label>
              <input
                type="text"
                value={form.businessName}
                onChange={e => setField('businessName', e.target.value)}
                placeholder="e.g., Pizza Roma"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Business Type</label>
              <select
                value={form.businessType}
                onChange={e => setField('businessType', e.target.value)}
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-pink-500 transition text-sm"
              >
                {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Your Name (Manager)</label>
              <input
                type="text"
                value={form.managerName}
                onChange={e => setField('managerName', e.target.value)}
                placeholder="e.g., John Smith"
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1.5">Business Code</label>
              <input
                type="text"
                value={form.code}
                onChange={e => setField('code', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="e.g., MYSHOP1"
                maxLength={20}
                className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm font-mono tracking-wider"
              />
              <p className="text-xs text-gray-600 mt-1">Workers will use this code to log in. 4-20 characters, letters and numbers only.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Manager PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={form.pin}
                  onChange={e => setField('pin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4 digits"
                  maxLength={4}
                  className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">Confirm PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  value={form.confirmPin}
                  onChange={e => setField('confirmPin', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4 digits"
                  maxLength={4}
                  className="w-full bg-[#111] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition text-sm"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 text-white py-3.5 rounded-xl font-bold transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Business Account'}
            </button>

            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="text-pink-500 hover:text-pink-400 transition">Sign in</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
