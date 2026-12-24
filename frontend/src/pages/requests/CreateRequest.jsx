import { useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { apiRequest } from '../../api/client.js';

export default function CreateRequest() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [items, setItems] = useState([
    { itemName: 'Woolen Blankets', quantity: 20, unit: 'pieces' },
    { itemName: 'Thermal Shawls', quantity: 10, unit: 'pieces' }
  ]);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const addRow = () => setItems((prev) => [...prev, { itemName: '', quantity: 1, unit: 'pieces' }]);
  const removeRow = (idx) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };
  const updateRow = (idx, field, value) => {
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const handleFilesSelected = (e) => {
    const picked = Array.from(e.target.files || []);
    if (!picked.length) return;
    setFiles((prev) => {
      const existing = new Set(prev.map((f) => `${f.name}-${f.size}`));
      const unique = picked.filter((f) => !existing.has(`${f.name}-${f.size}`));
      return [...prev, ...unique];
    });
    e.target.value = '';
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);
    if (!title.trim() || !category || !location.trim() || !description.trim() || !contactPhone.trim()) {
      setFeedback({ type: 'error', text: 'Complete all required request details before submitting.' });
      return;
    }
    const validItems = items.filter((it) => it.itemName.trim() && Number(it.quantity) > 0);
    if (!validItems.length) {
      setFeedback({ type: 'error', text: 'Add at least one physical item with quantity greater than 0.' });
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('location', location.trim());
      formData.append('description', description.trim());
      formData.append('contactPhone', contactPhone.trim());
      formData.append('items', JSON.stringify(validItems));
      for (const f of files) {
        formData.append('evidence', f);
      }
      await apiRequest('/api/requests', { method: 'POST', body: formData });
      setFeedback({ type: 'success', text: `Request "${title.trim()}" submitted for admin verification.` });
      setTitle('');
      setCategory('');
      setLocation('');
      setDescription('');
      setContactPhone('');
      setFiles([]);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to submit request.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900">Create Request</h1>
          <p className="text-sm text-slate-500 mt-1">List physical items needed and attach supporting documents</p>
        </div>

        {feedback && (
          <div
            role="status"
            className={`mb-5 px-4 py-3 rounded-lg text-sm border ${
              feedback.type === 'error'
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <section className="bg-white border border-slate-900/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Request details</h2>
            <div>
              <label htmlFor="req-title" className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
              <input
                id="req-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Winter Blanket Drive"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm focus:border-red-600 outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="req-category" className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                <select
                  id="req-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm bg-white focus:border-red-600 outline-none"
                >
                  <option value="" disabled>Select category</option>
                  <option value="clothing">Clothing</option>
                  <option value="education">Education</option>
                  <option value="food">Food</option>
                  <option value="hygiene">Hygiene</option>
                  <option value="household">Household</option>
                </select>
              </div>
              <div>
                <label htmlFor="req-location" className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
                <input
                  id="req-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Kathmandu"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm focus:border-red-600 outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="req-desc" className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                id="req-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Who needs these items and handover details"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm focus:border-red-600 outline-none"
              />
            </div>

            <div>
              <label htmlFor="req-phone" className="block text-sm font-medium text-slate-700 mb-1.5">Contact phone</label>
              <input
                id="req-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="9841002211"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm focus:border-red-600 outline-none"
              />
            </div>
          </section>

          <section className="bg-white border border-slate-900/[0.08] rounded-xl p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Physical items</h2>
            <div className="space-y-2.5">
              {items.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-center">
                  <input
                    type="text"
                    value={row.itemName}
                    onChange={(e) => updateRow(idx, 'itemName', e.target.value)}
                    placeholder="Item name"
                    aria-label="Item name"
                    className="col-span-2 sm:col-span-6 px-3 py-2 rounded-lg border border-slate-900/15 text-sm"
                  />
                  <input
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                    aria-label="Quantity"
                    className="col-span-1 sm:col-span-2 px-3 py-2 rounded-lg border border-slate-900/15 text-sm tabular-nums"
                  />
                  <select
                    value={row.unit}
                    onChange={(e) => updateRow(idx, 'unit', e.target.value)}
                    aria-label="Unit"
                    className="col-span-1 sm:col-span-3 px-3 py-2 rounded-lg border border-slate-900/15 text-sm bg-white"
                  >
                    <option value="pieces">pieces</option>
                    <option value="kg">kg</option>
                    <option value="liters">liters</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeRow(idx)}
                    disabled={items.length <= 1}
                    aria-label="Remove item"
                    className="col-span-2 sm:col-span-1 min-h-10 rounded-lg border border-slate-900/10 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addRow}
              className="px-3.5 py-2 rounded-lg border border-slate-900/10 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              + Add item
            </button>
          </section>

          <section className="bg-white border border-slate-900/[0.08] rounded-xl p-6 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Supporting evidence</h2>
            <p className="text-xs text-slate-500">JPG, PNG, or PDF up to 5 MB each — reviewed privately by admins</p>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              multiple
              onChange={handleFilesSelected}
              className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-slate-900/10 file:bg-slate-50 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-100 file:cursor-pointer"
            />
            {files.length > 0 && (
              <ul className="space-y-2 pt-1">
                {files.map((file, idx) => (
                  <li
                    key={`${file.name}-${file.size}-${idx}`}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs"
                  >
                    <span className="truncate text-slate-700 font-medium">
                      {file.name}{' '}
                      <span className="text-slate-400 font-normal">
                        ({(file.size / 1024).toFixed(0)} KB)
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="px-2 py-1 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 font-medium cursor-pointer shrink-0"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 px-6 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit for Verification'}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
