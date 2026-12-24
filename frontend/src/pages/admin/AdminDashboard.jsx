import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/AdminLayout.jsx';
import { apiRequest } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [activity, setActivity] = useState([]);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pData, aData] = await Promise.all([
        apiRequest('/api/admin/pending-requests'),
        apiRequest('/api/requests')
      ]);
      setPending(Array.isArray(pData.requests) ? pData.requests : []);
      setApproved(Array.isArray(aData.requests) ? aData.requests : []);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard data. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const pushActivity = (text) => {
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setActivity((prev) => [{ text, time }, ...prev]);
  };

  const handleApprove = async (req) => {
    setBusyId(req.id);
    setError('');
    try {
      await apiRequest(`/api/admin/requests/${req.id}/approve`, { method: 'PATCH' });
      setFeedback(`Approved "${req.title}" and published to Browse Requests.`);
      pushActivity(`Approved request "${req.title}" (#${req.id})`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Approval failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      setError('Please enter a rejection reason.');
      return;
    }
    setBusyId(rejectTarget.id);
    setError('');
    try {
      await apiRequest(`/api/admin/requests/${rejectTarget.id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ rejection_reason: rejectReason.trim() })
      });
      setFeedback(`Rejected "${rejectTarget.title}".`);
      pushActivity(`Rejected request "${rejectTarget.title}" (#${rejectTarget.id}): ${rejectReason.trim()}`);
      setRejectTarget(null);
      setRejectReason('');
      await loadData();
    } catch (err) {
      setError(err.message || 'Rejection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const combined = [...pending, ...approved];
  const catCounts = combined.reduce((acc, r) => {
    const key = (r.category || 'Uncategorized').trim();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const catEntries = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
  const maxCat = catEntries.length ? catEntries[0][1] : 1;

  return (
    <AdminLayout
      title="Admin Dashboard"
      subtitle={today}
      pendingCount={pending.length}
    >
      {feedback && (
        <div role="status" className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {feedback}
        </div>
      )}
      {error && (
        <div role="alert" className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7" aria-label="Summary metrics">
        <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Pending Requests</div>
          <div className="text-3xl font-semibold text-amber-700 mt-1 tabular-nums">{loading ? '—' : pending.length}</div>
          <div className="text-xs text-slate-500 mt-1">Awaiting review</div>
        </div>
        <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Approved Requests</div>
          <div className="text-3xl font-semibold text-emerald-700 mt-1 tabular-nums">{loading ? '—' : approved.length}</div>
          <div className="text-xs text-slate-500 mt-1">Published</div>
        </div>
        <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Rejected Requests</div>
          <div className="text-3xl font-semibold text-slate-900 mt-1 tabular-nums">—</div>
          <div className="text-xs text-slate-500 mt-1">Unavailable</div>
        </div>
        <div className="bg-white border border-slate-900/[0.08] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Requests</div>
          <div className="text-3xl font-semibold text-slate-900 mt-1 tabular-nums">—</div>
          <div className="text-xs text-slate-500 mt-1">Unavailable</div>
        </div>
      </section>

      <section className="mb-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pending Verification</h2>
            <p className="text-xs text-slate-500">Review submitted evidence files before approving or rejecting requests.</p>
          </div>
          <Link to="/admin/verifications" className="text-xs font-medium text-red-600 hover:underline">
            Open Verification Queue &rarr;
          </Link>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Request</th>
                <th className="py-3 px-4">Requester</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Evidence</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-500">Loading pending requests...</td></tr>
              ) : pending.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-slate-500">No pending requests awaiting verification.</td></tr>
              ) : (
                pending.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{req.title}</div>
                      <div className="text-xs text-slate-500">{req.category} &middot; {req.location}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800">{req.requester_name}</div>
                      <div className="text-xs text-slate-500">{req.requester_email}</div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{req.items?.length || 0} item(s)</td>
                    <td className="py-3.5 px-4">
                      {req.evidence?.length ? (
                        <div className="flex flex-wrap gap-1.5">
                          {req.evidence.map((ev, idx) => (
                            <a
                              key={ev.id}
                              href={`/api/admin/evidence/${ev.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                            >
                              File {idx + 1}
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                        Pending
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => handleApprove(req)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === req.id}
                          onClick={() => { setRejectTarget(req); setRejectReason(''); }}
                          className="px-3 py-1.5 rounded-lg bg-white text-red-600 border border-red-200 text-xs font-medium hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900">Category Breakdown</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">Derived from live pending and approved requests.</p>
          {catEntries.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">No pending or approved requests available yet.</div>
          ) : (
            <div className="space-y-3">
              {catEntries.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 capitalize">{cat}</span>
                    <span className="text-slate-500 tabular-nums">{count} request{count === 1 ? '' : 's'}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-600 rounded-full" style={{ width: `${Math.round((count / maxCat) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-base font-semibold text-slate-900">Session Activity</h2>
            <Link to="/admin/disputes" className="text-xs font-medium text-red-600 hover:underline">Disputes &rarr;</Link>
          </div>
          <p className="text-xs text-slate-500 mb-4">Verification actions recorded during this session.</p>
          {activity.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">No verification actions recorded in this session yet.</div>
          ) : (
            <ul className="space-y-2.5">
              {activity.map((item, idx) => (
                <li key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="text-slate-800">{item.text}</div>
                  <div className="text-slate-500 mt-1">{item.time}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {rejectTarget && (
        <div className="fixed inset-0 bg-slate-900/45 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Reject Donation Request</h2>
            <p className="text-xs text-slate-500 mb-4">Provide a clear reason for rejecting &ldquo;{rejectTarget.title}&rdquo;.</p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Ward verification document is unreadable or missing stamp."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm mb-4"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRejectTarget(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmReject} className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer">
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
