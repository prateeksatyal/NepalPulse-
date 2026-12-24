import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout.jsx';
import { apiRequest } from '../../api/client.js';

const initialDisputes = [
  {
    id: 'D-1042',
    drive: 'Winter Blanket Drive',
    donor: 'Bikash T. (9841556677)',
    recipient: 'Sita Sharma (9841002211)',
    items: '10 × Woolen Blankets, 4 × Baby Blankets',
    courierProof: 'Sundar Courier · Waybill #SC-99210',
    recipientClaim: 'Received 7 woolen blankets and 4 baby blankets; 1 sack appeared opened.',
    status: 'open',
    statusLabel: 'Open Dispute'
  },
  {
    id: 'D-1037',
    drive: 'Pokhara School Stationery Sets',
    donor: 'Suman R. (9856022334)',
    recipient: 'Gita K.C. (9856011223)',
    items: '30 × Notebook & Pen Sets',
    courierProof: 'Pathao Express · Tracking #PTH-55102',
    recipientClaim: 'Courier marked delivered, but school office has not received the parcel.',
    status: 'open',
    statusLabel: 'Open Dispute'
  }
];

export default function AdminDisputes() {
  const [disputes, setDisputes] = useState(initialDisputes);
  const [pendingCount, setPendingCount] = useState(0);
  const [active, setActive] = useState(null);
  const [outcome, setOutcome] = useState('completed');
  const [notes, setNotes] = useState('');
  const [alert, setAlert] = useState('');

  useEffect(() => {
    apiRequest('/api/admin/pending-requests')
      .then((d) => setPendingCount(Array.isArray(d.requests) ? d.requests.length : 0))
      .catch(() => {});
  }, []);

  const handleResolve = (e) => {
    e.preventDefault();
    if (!active || !notes.trim()) return;
    const label = outcome === 'completed' ? 'Completed' : outcome === 'partial' ? 'Partially Received' : 'Failed & Restored';
    setDisputes((prev) => prev.map((d) => (d.id === active.id ? { ...d, status: outcome, statusLabel: label } : d)));
    setAlert(`Dispute #${active.id} resolved as "${label}".`);
    setActive(null);
    setNotes('');
  };

  return (
    <AdminLayout
      title="Dispute Arbitration"
      subtitle="Compare donor courier proofs against recipient delivery claims and record fair outcomes."
      pendingCount={pendingCount}
    >
      {alert && (
        <div role="status" className="mb-4 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          {alert}
        </div>
      )}

      <div className="bg-white border border-slate-200/80 rounded-xl overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200/80 text-xs font-medium text-slate-500">
              <th className="py-3 px-4">Case &amp; Parties</th>
              <th className="py-3 px-4">Items</th>
              <th className="py-3 px-4">Courier Proof</th>
              <th className="py-3 px-4">Recipient Claim</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {disputes.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50/70">
                <td className="py-4 px-4">
                  <div className="font-semibold text-slate-900">#{d.id} &middot; {d.drive}</div>
                  <div className="text-xs text-slate-500">Donor: {d.donor}</div>
                  <div className="text-xs text-slate-500">Recipient: {d.recipient}</div>
                </td>
                <td className="py-4 px-4 text-slate-700">{d.items}</td>
                <td className="py-4 px-4 text-slate-600">{d.courierProof}</td>
                <td className="py-4 px-4 text-slate-600">{d.recipientClaim}</td>
                <td className="py-4 px-4">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-medium border whitespace-nowrap ${
                    d.status === 'open' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}>
                    {d.statusLabel}
                  </span>
                </td>
                <td className="py-4 px-4">
                  {d.status === 'open' ? (
                    <button type="button" onClick={() => { setActive(d); setOutcome('completed'); setNotes(''); }} className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium cursor-pointer">
                      Resolve
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Resolved</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {active && (
        <div className="fixed inset-0 bg-slate-900/45 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg w-full shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-3">Resolve Dispute #{active.id}</h2>
            <form onSubmit={handleResolve} className="space-y-4">
              <div className="space-y-2 text-sm">
                {[
                  ['completed', 'Mark Completed (full delivery verified)'],
                  ['partial', 'Mark Partially Received'],
                  ['failed', 'Mark Failed and Restore Quantities']
                ].map(([val, label]) => (
                  <label key={val} className="flex items-center gap-2.5 p-2.5 rounded-lg border border-slate-200 cursor-pointer">
                    <input type="radio" name="outcome" value={val} checked={outcome === val} onChange={() => setOutcome(val)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Mandatory Resolution Notes</label>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} required className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setActive(null)} className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-medium cursor-pointer">Apply Resolution</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
