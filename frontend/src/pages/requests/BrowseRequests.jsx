import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { apiRequest } from '../../api/client.js';

const categories = ['All', 'Clothing', 'Education', 'Food', 'Hygiene', 'Household'];

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BrowseRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiRequest('/api/requests');
        if (active) setRequests(data.requests || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load verified requests.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = requests.filter((req) => {
    const matchesCat =
      category === 'All' || (req.category || '').toLowerCase() === category.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (req.title || '').toLowerCase().includes(q) ||
      (req.location || '').toLowerCase().includes(q) ||
      (req.description || '').toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">Browse Requests</h1>
          <p className="text-sm text-slate-500 mt-1">Verified physical-item needs across Nepal</p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search requests or districts"
            aria-label="Search requests"
            className="flex-1 px-3.5 py-2.5 rounded-lg bg-white border border-slate-900/10 text-sm text-slate-900 focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-2 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  category === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-900/10 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-10 text-center text-sm text-slate-500">
            Loading verified requests...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-900/[0.08] rounded-xl p-10 text-center text-sm text-slate-500">
            No matching requests found
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((req) => {
              const items = Array.isArray(req.items) ? req.items : [];
              const totalReq = items.reduce((s, i) => s + Number(i.quantity_needed || 0), 0);
              const totalFul = items.reduce((s, i) => s + Number(i.quantity_fulfilled || 0), 0);
              const totalRes = items.reduce((s, i) => s + Number(i.quantity_reserved || 0), 0);
              const pct = totalReq > 0 ? Math.min(100, Math.round((totalFul / totalReq) * 100)) : 0;
              const categoryLabel = req.category
                ? req.category.charAt(0).toUpperCase() + req.category.slice(1)
                : 'General';

              return (
                <article
                  key={req.id}
                  className="bg-white border border-slate-900/[0.08] hover:border-slate-900/20 rounded-xl p-5 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>{categoryLabel}</span>
                      <span>{req.location}</span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 mb-1">{req.title}</h2>
                    <p className="text-xs text-slate-500 mb-3">
                      {req.requester_name || 'Community Member'}
                      {req.created_at ? ` · ${formatDate(req.created_at)}` : ''}
                    </p>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-5 leading-relaxed">{req.description}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5 tabular-nums">
                      <span>
                        {totalFul}/{totalReq} fulfilled
                        {totalRes > 0 ? ` · ${totalRes} reserved` : ''}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                      <div className="h-full bg-red-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <Link
                      to={`/requests/${req.id}`}
                      className="w-full min-h-10 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex items-center justify-center transition-colors"
                    >
                      Donate Items
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
