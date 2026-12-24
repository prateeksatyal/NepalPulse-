import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';

export default function EditRequest() {
  const [title, setTitle] = useState('Sindhupalchok Winter Blanket Drive');
  const [category, setCategory] = useState('Clothing');
  const [location, setLocation] = useState('Chautara, Sindhupalchok');
  const [items, setItems] = useState([
    { name: 'Woolen Blankets', qty: 40, unit: 'pieces', min: 16, locked: true },
    { name: 'Baby Blankets', qty: 15, unit: 'pieces', min: 6, locked: true },
    { name: 'Thermal Shawls', qty: 20, unit: 'pieces', min: 1, locked: false }
  ]);
  const [savedMsg, setSavedMsg] = useState('');
  const [showCloseModal, setShowCloseModal] = useState(false);

  const addItem = () => setItems((prev) => [...prev, { name: '', qty: 1, unit: 'pieces', min: 1, locked: false }]);
  const removeItem = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const handleSave = (e) => {
    e.preventDefault();
    setSavedMsg('Changes saved to request draft.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Edit Donation Request</h1>
          <p className="text-sm text-slate-500 mt-1">
            Update details or adjust quantities above already-pledged counts.
          </p>
        </div>

        {savedMsg && (
          <div role="status" className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Request Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Request Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white">
                  {['Clothing', 'Education', 'Food', 'Hygiene', 'Household'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm" />
            </div>
          </section>

          <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">Requested Physical Items</h2>
              <button type="button" onClick={addItem} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                + Add Item
              </button>
            </div>
            <div className="space-y-3">
              {items.map((it, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-center">
                  <input
                    value={it.name}
                    onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, name: e.target.value } : r)))}
                    placeholder="Item name"
                    className="col-span-2 sm:col-span-5 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <input
                    type="number"
                    min={it.min}
                    value={it.qty}
                    onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, qty: e.target.value } : r)))}
                    className="col-span-1 sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-sm tabular-nums"
                  />
                  <input
                    value={it.unit}
                    onChange={(e) => setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)))}
                    className="col-span-1 sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    disabled={it.locked}
                    onClick={() => removeItem(idx)}
                    className="col-span-2 sm:col-span-2 min-h-10 px-3 rounded-lg bg-red-50 text-red-600 border border-red-200 text-xs font-medium disabled:opacity-45 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setShowCloseModal(true)} className="px-4 py-2 rounded-lg bg-red-50 text-red-600 border border-red-200 text-sm font-medium cursor-pointer">
              Close Request Early
            </button>
            <div className="flex gap-2">
              <Link to="/my-requests" className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700">
                Cancel
              </Link>
              <button type="submit" className="px-5 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 cursor-pointer">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </main>

      {showCloseModal && (
        <div className="fixed inset-0 bg-slate-900/45 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Close Request Early?</h2>
            <p className="text-sm text-slate-500 mb-5">
              Closing stops new donor pledges while preserving existing commitments.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCloseModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium cursor-pointer">
                Keep Active
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCloseModal(false);
                  setSavedMsg('Request marked closed.');
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium cursor-pointer"
              >
                Confirm Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
