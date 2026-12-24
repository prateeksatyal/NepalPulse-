import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { apiRequest } from '../../api/client.js';

const statusLabels = {
  pending_delivery: 'Pending Delivery',
  awaiting_confirmation: 'Awaiting Confirmation',
  completed: 'Completed',
  partially_received: 'Partially Received',
  disputed: 'Disputed',
  cancelled: 'Cancelled',
  failed: 'Failed'
};

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [filter, setFilter] = useState('All');

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/donations/my-donations');
      setDonations(Array.isArray(data.donations) ? data.donations : []);
    } catch (err) {
      setError(err.message || 'Unable to load your donations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  const handleCancel = async (id) => {
    setError('');
    setFeedback('');
    try {
      await apiRequest(`/api/donations/${id}/cancel`, { method: 'PATCH' });
      setFeedback(`Donation #D-${id} cancelled and item quantities restored.`);
      await loadDonations();
    } catch (err) {
      setError(err.message || 'Unable to cancel donation.');
    }
  };

  const formatCountdown = (d) => {
    if (d.status !== 'pending_delivery') return statusLabels[d.status] || d.status;
    const hrs = Number(d.hours_remaining || 0);
    const days = Math.floor(hrs / 24);
    const remHrs = hrs % 24;
    return `${days}d ${remHrs}h left`;
  };

  const visible = donations.filter((d) => filter === 'All' || statusLabels[d.status] === filter);
  const counts = {
    total: donations.length,
    pending: donations.filter((d) => d.status === 'pending_delivery').length,
    awaiting: donations.filter((d) => d.status === 'awaiting_confirmation').length,
    completed: donations.filter((d) => d.status === 'completed').length
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">My Donations</h1>
            <p className="text-sm text-slate-500 mt-1">Track your pledged physical-item commitments and 3-day delivery deadlines.</p>
          </div>
          <Link to="/requests" className="min-h-11 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex items-center">
            Browse Active Requests
          </Link>
        </div>

        {feedback && (
          <div role="status" className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {feedback}
          </div>
        )}
        {error && (
          <div role="alert" className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Pledges', val: counts.total, cls: 'text-slate-900' },
            { label: 'Pending Delivery', val: counts.pending, cls: 'text-blue-700' },
            { label: 'Awaiting Confirmation', val: counts.awaiting, cls: 'text-purple-700' },
            { label: 'Completed', val: counts.completed, cls: 'text-emerald-700' }
          ].map((s) => (
            <div key={s.label} className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
              <div className="text-xs font-medium text-slate-500">{s.label}</div>
              <div className={`text-2xl font-semibold mt-1 tabular-nums ${s.cls}`}>{loading ? '—' : s.val}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Pending Delivery', 'Awaiting Confirmation', 'Completed', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium border cursor-pointer ${
                filter === tab ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-900/10 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-10 text-center text-sm text-slate-500">
            Loading your donations...
          </div>
        ) : visible.length === 0 ? (
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-10 text-center text-sm text-slate-500">
            No donations found for this filter. Browse active requests to pledge physical items.
          </div>
        ) : (
          <div className="space-y-4">
            {visible.map((d) => (
              <article key={d.id} className="bg-white border border-slate-900/[0.08] rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">{d.request_title}</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ref: #D-{d.id} &middot; {d.request_location} &middot; Recipient: {d.recipient_name}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 tabular-nums">
                      {formatCountdown(d)}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                      {statusLabels[d.status] || d.status}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(d.items || []).map((it) => (
                    <span key={it.id} className="px-2.5 py-1 rounded-md text-xs bg-slate-100 text-slate-700 font-medium tabular-nums">
                      {it.quantity_pledged} &times; {it.item_name}
                    </span>
                  ))}
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <Link to={`/requests/${d.request_id}`} className="px-3.5 py-2 rounded-lg border border-slate-900/10 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    View Request Details
                  </Link>
                  {d.status === 'pending_delivery' && (
                    <div className="flex gap-2">
                      <Link to="/donation-receipt" className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700">
                        Upload Proof
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCancel(d.id)}
                        className="px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 cursor-pointer"
                      >
                        Cancel Pledge
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
