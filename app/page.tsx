import Link from 'next/link';
import { ClipboardList, AlertTriangle, Clock, ArrowRight, CheckCircle, MessageSquare, Star } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-pink-500" />
          <span className="text-xl font-bold">ShiftLog</span>
        </div>
        <Link
          href="/login"
          className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition"
        >
          Try Free
        </Link>
      </nav>

      {/* Hero */}
      <section className="text-center px-6 py-24 max-w-4xl mx-auto">
        <div className="inline-block bg-pink-500/10 text-pink-400 text-sm px-4 py-1.5 rounded-full mb-6 border border-pink-500/20">
          Built for shift workers
        </div>
        <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
          Stop losing critical info{' '}
          <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            between shifts
          </span>
        </h1>
        <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
          ShiftLog gives your team a simple, structured way to hand off shifts.
          What happened, what matters, what&apos;s next — all in one place.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-bold hover:opacity-90 transition flex items-center justify-center gap-2"
          >
            Try Free — No Setup Needed
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
        <p className="text-gray-600 text-sm mt-4">No credit card. Works on mobile. 2 minutes to start.</p>
      </section>

      {/* Problem */}
      <section className="bg-[#111] py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-5xl mb-6">😤</div>
          <h2 className="text-3xl md:text-4xl font-black mb-6">
            Your team uses WhatsApp and sticky notes.<br />
            <span className="text-pink-500">Information gets lost. Every. Single. Day.</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6 mt-12 text-left">
            {[
              { emoji: '📱', title: 'Lost in WhatsApp', desc: 'Critical updates buried under memes and personal messages. No one reads it.' },
              { emoji: '🗒️', title: 'Sticky notes disappear', desc: '"Who threw away the note about the broken freezer?" Sound familiar?' },
              { emoji: '🤷', title: 'No accountability', desc: 'When something goes wrong, no one knows who knew what, or when.' },
            ].map((item) => (
              <div key={item.title} className="bg-[#1a1a1a] p-6 rounded-xl border border-white/5">
                <div className="text-3xl mb-3">{item.emoji}</div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4">Everything your team needs</h2>
            <p className="text-gray-400 text-lg">Simple enough for every worker. Powerful enough for every manager.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <CheckCircle className="w-8 h-8 text-pink-500" />,
                title: 'Instant Handoffs',
                desc: 'Document everything in seconds. Pass it on with one tap. The next shift knows exactly what happened.',
              },
              {
                icon: <AlertTriangle className="w-8 h-8 text-orange-500" />,
                title: 'Never Miss Urgent Info',
                desc: 'Urgent items are highlighted in red. Impossible to miss, impossible to ignore. Your team stays safe.',
              },
              {
                icon: <Clock className="w-8 h-8 text-purple-500" />,
                title: 'Full Shift History',
                desc: 'Complete record of what happened every shift. Find out when something happened and who reported it.',
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-gradient-to-br from-white/5 to-white/[0.02] p-8 rounded-2xl border border-white/10">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-[#111] py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4">How it works</h2>
            <p className="text-gray-400">Up and running in under 2 minutes</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', icon: <Clock className="w-10 h-10" />, title: 'Start Your Shift', desc: 'Open ShiftLog on your phone, tap your name, enter your PIN. Your shift starts.' },
              { step: '2', icon: <MessageSquare className="w-10 h-10" />, title: 'Log What Happens', desc: 'Add notes as things happen. Mark urgent items, create tasks for the next team.' },
              { step: '3', icon: <ArrowRight className="w-10 h-10" />, title: 'Hand Off Instantly', desc: 'Hit "End Shift". Review your summary. One tap and the next team is fully briefed.' },
            ].map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  {step.icon}
                </div>
                <div className="text-sm text-pink-500 font-bold mb-2">STEP {step.step}</div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black mb-4">Teams love ShiftLog</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                quote: 'Finally, no more "I didn\'t know about the leak!" The kitchen crew actually reads the handoffs now.',
                name: 'Carlos M.',
                role: 'Restaurant Manager, Madrid',
              },
              {
                quote: 'Our nurses actually look forward to shift change now. No more 30-minute overlap meetings.',
                name: 'Sara K.',
                role: 'Clinic Supervisor, Tel Aviv',
              },
              {
                quote: 'Cut our shift overlap time from 30 minutes to 5. That\'s real money saved every week.',
                name: 'David R.',
                role: 'Hotel Operations, London',
              },
            ].map((testimonial) => (
              <div key={testimonial.name} className="bg-[#1a1a1a] p-6 rounded-2xl border border-white/5">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-gray-300 mb-6 leading-relaxed">&ldquo;{testimonial.quote}&rdquo;</p>
                <div>
                  <div className="font-bold">{testimonial.name}</div>
                  <div className="text-gray-500 text-sm">{testimonial.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black mb-6">
            Ready to fix your{' '}
            <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
              shift handoffs?
            </span>
          </h2>
          <p className="text-gray-400 text-xl mb-10">
            Join hundreds of teams who never lose critical shift info again.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-10 py-5 rounded-xl text-xl font-bold hover:opacity-90 transition"
          >
            Start Free Trial
            <ArrowRight className="w-6 h-6" />
          </Link>
          <p className="text-gray-600 mt-4">Demo code: DEMO123</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-gray-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <ClipboardList className="w-4 h-4 text-pink-500" />
          <span className="font-semibold text-white">ShiftLog</span>
        </div>
        <p>© 2024 ShiftLog. Built for shift workers everywhere.</p>
      </footer>
    </div>
  );
}
