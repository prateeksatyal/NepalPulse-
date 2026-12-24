import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function getAvailable(item) {
  const needed = Number(item.quantity_needed || 0);
  const reserved = Number(item.quantity_reserved || 0);
  const fulfilled = Number(item.quantity_fulfilled || 0);
  return Math.max(0, needed - reserved - fulfilled);
}

export default function RequestDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [quantities, setQuantities] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadRequest = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const data = await apiRequest(`/api/requests/${encodeURIComponent(id)}`);
      const req = data.request || null;
      if (!req) {
        setNotFound(true);
        setRequest(null);
        setQuantities([]);
      } else {
        setRequest(req);
        const items = Array.isArray(req.items) ? req.items : [];
        setQuantities(items.map(() => 0));
      }
    } catch {
      setNotFound(true);
      setRequest(null);
      setQuantities([]);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setFeedback(null);
    loadRequest();
  }, [loadRequest]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full text-center text-sm text-slate-500">
          Loading request details...
        </main>
        <Footer />
      </div>
    );
  }

  if (notFound || !request) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <main className="flex-1 max-w-2xl mx-auto px-4 py-16 w-full">
          <Link to="/requests" className="text-sm text-slate-600 hover:text-slate-900 inline-block mb-6">
            &larr; Back to Browse Requests
          </Link>
          <section className="bg-white border border-slate-200/80 rounded-xl p-10 text-center shadow-xs">
            <h1 className="text-2xl font-semibold text-slate-900 mb-2">Request Not Found</h1>
            <p className="text-sm text-slate-500 mb-6">
              We could not find a donation request matching that ID. It may have been removed or the link is invalid.
            </p>
            <Link to="/requests" className="px-5 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex">
              Browse Active Requests
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const items = Array.isArray(request.items) ? request.items : [];

  const updateQty = (idx, nextVal) => {
    const max = getAvailable(items[idx]);
    const parsed = Number.isFinite(Number(nextVal)) ? Math.floor(Number(nextVal)) : 0;
    const clamped = Math.max(0, Math.min(max, parsed));
    setQuantities((prev) => prev.map((q, i) => (i === idx ? clamped : q)));
  };

  const handleReserve = async () => {
    setFeedback(null);

    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }

    const selected = items
      .map((it, idx) => ({
        requestItemId: it.id,
        quantityPledged: Math.min(getAvailable(it), Math.max(0, quantities[idx] || 0))
      }))
      .filter((entry) => entry.quantityPledged > 0);

    if (selected.length === 0) {
      setFeedback({ type: 'error', text: 'Select at least 1 available item to reserve.' });
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/api/donations', {
        method: 'POST',
        body: JSON.stringify({
          requestId: request.id,
          items: selected
        })
      });
      await loadRequest();
      setFeedback({
        type: 'success',
        text: 'Donation reserved. Deliver your pledged items within 3 days.'
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to reserve donation.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">
        <Link to="/requests" className="text-sm text-slate-600 hover:text-slate-900 inline-block mb-5">
          &larr; Back to Browse Requests
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h1 className="text-2xl font-semibold text-slate-900">{request.title}</h1>
                {request.status === 'approved' && (
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                    &#10003; Admin Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mb-4">
                {request.location} &middot; Requested by {request.requester_name || 'Community Member'}
                {request.created_at ? ` · Posted ${formatDate(request.created_at)}` : ''}
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">{request.description}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Requested Physical Items</h2>
              {items.map((it, idx) => {
                const needed = Number(it.quantity_needed || 0);
                const reserved = Number(it.quantity_reserved || 0);
                const fulfilled = Number(it.quantity_fulfilled || 0);
                const available = getAvailable(it);
                const selectedQty = quantities[idx] || 0;
                const pct = needed > 0 ? Math.min(100, Math.round((fulfilled / needed) * 100)) : 0;

                return (
                  <div key={it.id} className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
                      <div>
                        <div className="font-semibold text-sm text-slate-900">
                          {it.item_name}{' '}
                          <span className="text-xs font-normal text-slate-500">({it.unit || 'pieces'})</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          Requested {needed} &middot; Reserved {reserved} &middot; Fulfilled {fulfilled}
                        </div>
                        <span
                          className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-md tabular-nums ${
                            available > 0
                              ? 'text-emerald-700 bg-emerald-50'
                              : 'text-slate-500 bg-slate-100'
                          }`}
                        >
                          {available > 0 ? `${available} available` : 'Fully reserved'}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(idx, selectedQty - 1)}
                          disabled={selectedQty <= 0}
                          aria-label={`Decrease ${it.item_name}`}
                          className="w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          &minus;
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={available}
                          value={selectedQty}
                          onChange={(e) => updateQty(idx, e.target.value)}
                          disabled={available <= 0}
                          aria-label={`Quantity for ${it.item_name}`}
                          className="w-14 h-10 text-center rounded-lg border border-slate-200 text-sm font-semibold tabular-nums text-slate-900 disabled:bg-slate-50 disabled:text-slate-400"
                        />
                        <button
                          type="button"
                          onClick={() => updateQty(idx, selectedQty + 1)}
                          disabled={selectedQty >= available}
                          aria-label={`Increase ${it.item_name}`}
                          className="w-10 h-10 rounded-lg border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-red-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-slate-500 tabular-nums">{fulfilled}/{needed} fulfilled</span>
                    </div>
                  </div>
                );
              })}
            </section>
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm lg:sticky lg:top-20">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Your Donation Selection</h2>
            <div className="space-y-3 mb-5">
              {items.map((it, idx) => {
                const available = getAvailable(it);
                return (
                  <div key={it.id} className="flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-slate-900">{it.item_name}</div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {available} {it.unit || 'pieces'} available
                      </div>
                    </div>
                    <span className="font-semibold tabular-nums text-slate-900">{quantities[idx] || 0}</span>
                  </div>
                );
              })}
            </div>

            {feedback && (
              <div
                role="status"
                className={`mb-4 p-3 rounded-lg text-xs space-y-1.5 ${
                  feedback.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                <p>{feedback.text}</p>
                {feedback.type === 'success' && (
                  <Link to="/my-donations" className="inline-block font-semibold underline hover:text-emerald-900">
                    View in My Donations &rarr;
                  </Link>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleReserve}
              disabled={submitting}
              className="w-full min-h-11 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Reserving...' : 'Reserve Donation'}
            </button>
            <p className="text-xs text-slate-500 mt-3 text-center">
              3-day delivery commitment applies once reserved.
            </p>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
