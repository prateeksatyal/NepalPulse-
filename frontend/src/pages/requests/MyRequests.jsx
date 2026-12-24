import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { apiRequest } from '../../api/client.js';

const STATUS_META = {
  approved: {
    label: 'Approved & Active',
    badge: 'bg-blue-50 text-blue-700 border-blue-200'
  },
  pending: {
    label: 'Pending Review',
    badge: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  rejected: {
    label: 'Rejected',
    badge: 'bg-red-50 text-red-700 border-red-200'
  },
  fulfilled: {
    label: 'Fulfilled',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  closed: {
    label: 'Closed',
    badge: 'bg-slate-100 text-slate-600 border-slate-200'
  }
};

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/requests/my-requests');
        if (active) setRequests(data.requests || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your requests.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeCount = requests.filter((r) => r.status === 'approved').length;
  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">My Requests</h1>
            <p className="text-sm text-slate-500 mt-1">Manage your submitted community drives and track fulfillment.</p>
          </div>
          <Link to="/create-request" className="min-h-11 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex items-center">
            + Create Request
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Active Requests</div>
            <div className="text-2xl font-semibold text-blue-700 mt-1 tabular-nums">{activeCount}</div>
          </div>
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Pending Verification</div>
            <div className="text-2xl font-semibold text-amber-700 mt-1 tabular-nums">{pendingCount}</div>
          </div>
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
            <div className="text-xs font-medium text-slate-500">Total Listed</div>
            <div className="text-2xl font-semibold text-slate-900 mt-1 tabular-nums">{requests.length}</div>
          </div>
        </div>

        {error && (
          <div role="alert" className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto shadow-xs">
          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">Loading your requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-500">You have not submitted any requests yet.</p>
              <Link
                to="/create-request"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700"
              >
                Create your first request
              </Link>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Request &amp; Location</th>
                  <th className="py-3 px-4">Itemized Needs</th>
                  <th className="py-3 px-4">Fulfillment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {requests.map((r) => {
                  const itemsList = Array.isArray(r.items) ? r.items : [];
                  const totalNeeded = itemsList.reduce((sum, it) => sum + Number(it.quantity_needed || 0), 0);
                  const totalFulfilled = itemsList.reduce((sum, it) => sum + Number(it.quantity_fulfilled || 0), 0);
                  const pct = totalNeeded > 0 ? Math.min(100, Math.round((totalFulfilled / totalNeeded) * 100)) : 0;
                  const meta = STATUS_META[r.status] || {
                    label: r.status || 'Pending Review',
                    badge: 'bg-slate-100 text-slate-700 border-slate-200'
                  };
                  const canEdit = r.status === 'pending';
                  const itemsSummary = itemsList.length
                    ? itemsList.map((it) => `${it.quantity_needed} ${it.unit || 'pieces'} ${it.item_name}`).join(', ')
                    : '—';

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-900">{r.title}</div>
                        <div className="text-xs text-slate-500">
                          {r.location} &middot; REQ-{r.id}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-600 max-w-xs">{itemsSummary}</td>
                      <td className="py-4 px-4">
                        <div className="w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden mb-1">
                          <div className="h-full bg-red-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums">
                          {totalFulfilled} of {totalNeeded} ({pct}%)
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-medium border whitespace-nowrap ${meta.badge}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {canEdit ? (
                          <Link
                            to={`/edit-request?id=${r.id}`}
                            className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-50"
                          >
                            Edit
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="Only requests in Pending Review can be edited"
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-400 cursor-not-allowed"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
