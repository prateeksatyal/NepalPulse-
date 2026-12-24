import { useEffect, useState, useCallback } from 'react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { apiRequest } from '../../api/client.js';

export default function AdminVerifications() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/api/admin/pending-requests');
      setPending(Array.isArray(data.requests) ? data.requests : []);
    } catch (err) {
      setError(err.message || 'Unable to load pending requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleApprove = async (req) => {
    setError('');
    try {
      await apiRequest(`/api/admin/requests/${req.id}/approve`, { method: 'PATCH' });
      setFeedback(`Approved "${req.title}" and published to Browse Requests.`);
      await loadQueue();
    } catch (err) {
      setError(err.message || 'Approval failed.');
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) {
      setError('Please enter a rejection reason.');
      return;
    }
    try {
      await apiRequest(`/api/admin/requests/${rejectTarget.id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ rejection_reason: rejectReason.trim() })
      });
      setFeedback(`Rejected "${rejectTarget.title}".`);
      setRejectTarget(null);
      setRejectReason('');
      await loadQueue();
    } catch (err) {
      setError(err.message || 'Rejection failed.');
    }
  };

  return (
    <AdminLayout
      title="Pending Verification"
      subtitle="Inspect supporting documents before approving or rejecting donation requests."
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

      {loading ? (
        <div className="bg-white border border-slate-200/80 rounded-xl p-10 text-center text-sm text-slate-500">
          Loading pending verification requests...
        </div>
      ) : pending.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-xl p-10 text-center text-sm text-slate-500">
          No pending requests awaiting verification.
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map((req) => (
            <article key={req.id} className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{req.title}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Requester: {req.requester_name} ({req.requester_email}) &middot; {req.location}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">{req.category}</span>
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">Pending</span>
                </div>
              </div>
              <p className="text-sm text-slate-600">{req.description}</p>
              <div className="flex flex-wrap gap-2">
                {(req.items || []).map((it) => (
                  <span key={it.id} className="px-2.5 py-1 rounded-md text-xs bg-slate-100 text-slate-700 font-medium tabular-nums">
                    {it.quantity_needed} &times; {it.item_name}
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(req.evidence || []).map((ev, idx) => (
                    <a
                      key={ev.id}
                      href={`/api/admin/evidence/${ev.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100"
                    >
                      View Evidence {idx + 1}
                    </a>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleApprove(req)} className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 cursor-pointer">
                    Approve &amp; Publish
                  </button>
                  <button type="button" onClick={() => { setRejectTarget(req); setRejectReason(''); }} className="px-3.5 py-2 rounded-lg bg-white text-red-600 border border-red-200 text-xs font-medium hover:bg-red-50 cursor-pointer">
                    Reject with Reason
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 bg-slate-900/45 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Reject Donation Request</h2>
            <p className="text-xs text-slate-500 mb-4">Provide a clear reason for rejecting &ldquo;{rejectTarget.title}&rdquo;.</p>
            <textarea rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm mb-4" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRejectTarget(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="button" onClick={handleReject} className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
