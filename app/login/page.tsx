'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ClipboardList, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';

interface Worker {
  id: number;
  name: string;
  role: string;
}

type Step = 'code' | 'worker' | 'pin';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('code');
  const [businessCode, setBusinessCode] = useState('');
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleCodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/users?code=${businessCode.trim().toUpperCase()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid code');
      setWorkers(data.users);
      setStep('worker');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function handleWorkerSelect(worker: Worker) {
    setSelectedWorker(worker);
    setPin('');
    setError('');
    setStep('pin');
  }

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessCode: businessCode.trim().toUpperCase(),
          userId: selectedWorker!.id,
          pin,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      router.push('/app');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function addPin(digit: string) {
    if (pin.length < 4) setPin(prev => prev + digit);
  }

  function deletePin() {
    setPin(prev => prev.slice(0, -1));
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center px-6 py-12">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <ClipboardList className="w-8 h-8 text-pink-500" />
        <span className="text-2xl font-black">ShiftLog</span>
      </div>

      <div className="w-full max-w-sm">
        {/* Step: Enter Business Code */}
        {step === 'code' && (
          <div>
            <h1 className="text-3xl font-black mb-2 text-center">Welcome back</h1>
            <p className="text-gray-400 text-center mb-8">Enter your business code to continue</p>
            <form onSubmit={handleCodeSubmit} className="space-y-4">
              <input
                type="text"
                value={businessCode}
                onChange={e => setBusinessCode(e.target.value.toUpperCase())}
                placeholder="e.g. DEMO123"
                className="w-full bg-[#1a1a1a] border border-white/10 rounded-xl px-5 py-4 text-white text-center text-2xl font-bold tracking-widest placeholder:text-gray-600 focus:outline-none focus:border-pink-500 transition"
                maxLength={20}
                autoFocus
              />
              {error && <p className="text-red-400 text-sm text-center">{error}</p>}
              <button
                type="submit"
                disabled={!businessCode.trim() || loading}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50 hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Continue <ArrowRight className="w-5 h-5" /></>}
              </button>
            </form>
            <p className="text-center text-gray-600 text-sm mt-6">Demo: use code <span className="text-gray-400 font-mono">DEMO123</span></p>
            <p className="text-center text-sm text-gray-600 mt-4">
              New business?{' '}
              <Link href="/register" className="text-pink-500 hover:text-pink-400 transition">
                Register here
              </Link>
            </p>
          </div>
        )}

        {/* Step: Select Worker */}
        {step === 'worker' && (
          <div>
            <button onClick={() => setStep('code')} className="flex items-center gap-1 text-gray-400 hover:text-white mb-6 transition">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-black mb-2">Who are you?</h1>
            <p className="text-gray-400 mb-6">Select your name to continue</p>
            <div className="space-y-3">
              {workers.map(worker => (
                <button
                  key={worker.id}
                  onClick={() => handleWorkerSelect(worker)}
                  className="w-full bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-white/10 hover:border-pink-500/50 rounded-xl px-5 py-4 text-left transition flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-lg">{worker.name}</div>
                    <div className="text-sm text-gray-500 capitalize">{worker.role}</div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-pink-500 transition" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step: Enter PIN */}
        {step === 'pin' && (
          <div>
            <button onClick={() => setStep('worker')} className="flex items-center gap-1 text-gray-400 hover:text-white mb-6 transition">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-black mb-1">Enter your PIN</h1>
            <p className="text-gray-400 mb-8">Hey {selectedWorker?.name} 👋</p>

            <form onSubmit={handlePinSubmit}>
              {/* PIN display */}
              <div className="flex justify-center gap-4 mb-8">
                {[0, 1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition ${
                      pin.length > i ? 'border-pink-500 bg-pink-500/10 text-pink-400' : 'border-white/10 bg-[#1a1a1a]'
                    }`}
                  >
                    {pin.length > i ? '●' : ''}
                  </div>
                ))}
              </div>

              {error && <p className="text-red-400 text-sm text-center mb-4">{error}</p>}

              {/* Numpad */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => addPin(digit)}
                    className="bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-white/10 rounded-xl py-4 text-xl font-bold transition active:scale-95"
                  >
                    {digit}
                  </button>
                ))}
                <div />
                <button
                  type="button"
                  onClick={() => addPin('0')}
                  className="bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-white/10 rounded-xl py-4 text-xl font-bold transition active:scale-95"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={deletePin}
                  className="bg-[#1a1a1a] hover:bg-[#2a2a2a] border border-white/10 rounded-xl py-4 text-xl font-bold transition active:scale-95"
                >
                  ⌫
                </button>
              </div>

              <button
                type="submit"
                disabled={pin.length !== 4 || loading}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50 hover:opacity-90 transition flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
