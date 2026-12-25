import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';

const faqs = [
  {
    q: 'Why does NepalPulse prohibit cash donations?',
    a: 'NepalPulse focuses exclusively on verifiable physical goods—blankets, school supplies, dry food, and hygiene kits—so donors know exactly what reaches families without financial intermediaries.'
  },
  {
    q: 'Can one account both request and donate items?',
    a: 'Yes. Every citizen registers with one unified account and can create verified requests or donate physical items to approved drives.'
  },
  {
    q: 'How does the 72-hour delivery commitment work?',
    a: 'Once a donor commits to donating items, they have 72 hours to hand over or dispatch the goods and submit courier proof so unfulfilled pledges do not block other donors.'
  },
  {
    q: 'How is delivery confirmed by the recipient?',
    a: 'Recipients mark each delivery as Full Delivery, Partial Delivery, or Disputed Delivery for admin review.'
  }
];

export default function About() {
  const [openIdx, setOpenIdx] = useState(0);
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#how-it-works') {
      const el = document.getElementById('how-it-works');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-14">
        <section className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-tight">
            Direct physical-item relief across <span className="text-red-600">Nepal</span>
          </h1>
          <p className="text-slate-600 mt-3 text-base leading-relaxed">
            NepalPulse connects verified community needs with local citizens ready to supply essential goods—no cash handling, private ward verification, and 72-hour delivery tracking.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/requests" className="min-h-11 px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex items-center">
              Browse Requests
            </Link>
            <Link to="/register" className="min-h-11 px-5 py-2.5 rounded-lg bg-white border border-slate-900/10 text-slate-900 text-sm font-medium hover:bg-slate-50 inline-flex items-center">
              Create Account
            </Link>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-20">
          <h2 className="text-xl font-semibold text-slate-900">How It Works</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">Four steps from verified need to confirmed handover</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { n: '1', t: 'Submit & Attach Proof', d: 'List needed physical items with supporting ward letters or photos' },
              { n: '2', t: 'Admin Verification', d: 'Administrators privately inspect documents before publishing' },
              { n: '3', t: '72-Hour Commitment', d: 'Donors pledge specific quantities and dispatch within 3 days' },
              { n: '4', t: '3-Way Confirmation', d: 'Recipients confirm full, partial, or disputed delivery' }
            ].map((step) => (
              <div key={step.n} className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
                <div className="text-xs font-semibold text-red-600 mb-2 tabular-nums">0{step.n}</div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1.5">{step.t}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-slate-900">Questions</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">Core rules behind NepalPulse</p>
          <div className="divide-y divide-slate-900/[0.08] bg-white border border-slate-900/[0.08] rounded-xl overflow-hidden">
            {faqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 text-sm font-medium text-slate-900 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span className="text-slate-400 text-base leading-none">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
