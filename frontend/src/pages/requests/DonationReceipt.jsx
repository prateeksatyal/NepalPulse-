import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';

export default function DonationReceipt() {
  const [courier, setCourier] = useState('');
  const [tracking, setTracking] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    if (!courier || !tracking.trim()) {
      setError('Select a courier or handover method and enter a tracking or waybill number.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
        <Link to="/my-donations" className="text-sm text-slate-600 hover:text-slate-900 inline-block mb-4">
          &larr; Back to My Donations
        </Link>
        <h1 className="text-2xl font-semibold text-slate-900 mb-6">Donation Handover &amp; Courier Proof</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 bg-white border border-slate-900/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Dispatch &amp; Proof Details</h2>
            {error && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}
            {submitted && (
              <div role="status" className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
                Handover details recorded for preview.
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Courier / Handover Method</label>
              <select value={courier} onChange={(e) => setCourier(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white" required>
                <option value="" disabled>Select courier or drop-off method</option>
                <option value="Pathao Express">Pathao Express</option>
                <option value="Sundar Courier">Sundar Courier</option>
                <option value="Local In-Person Drop-off">Local In-Person Drop-off</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Tracking or Waybill Number</label>
              <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. PTH-2026-88412" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Courier Receipt / Handover Photo</label>
              <input type="file" accept="image/*,.pdf" className="block w-full text-sm text-slate-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Handover Remarks (optional)</label>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Packed in 2 waterproof sacks" className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Link to="/my-donations" className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700">Cancel</Link>
              <button type="submit" className="px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 cursor-pointer">Confirm Dispatch</button>
            </div>
          </form>

          <aside className="lg:col-span-5 bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-3 text-sm">
            <h2 className="text-base font-semibold text-slate-900">Handover Summary</h2>
            <div className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-medium">#D-1084</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Drive</span><span className="font-medium text-right">Sindhupalchok Winter Blanket Drive</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Items</span><span className="font-medium text-right">6 Woolen Blankets, 4 Thermal Shawls</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Recipient</span><span className="font-medium">Sita Sharma</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Deadline</span><span className="font-medium text-amber-700">1 day 14 hrs left</span></div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
