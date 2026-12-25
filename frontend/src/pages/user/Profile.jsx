import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Profile() {
  const { user } = useAuth();
  const displayName = user?.full_name || 'Citizen';
  const initials = displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 w-full space-y-6">
        <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-wrap items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-slate-900 text-white text-lg font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{displayName}</h1>
            <p className="text-sm text-slate-500">
              {user?.email || ''} &middot; {user?.district || 'Not specified'}
            </p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 capitalize">
              {user?.role === 'admin' ? 'Administrator' : 'Citizen'}
            </span>
          </div>
        </section>

        <section className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Account Details</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500 mb-1">Full Name</dt>
              <dd className="font-medium text-slate-900">{displayName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-1">Email Address</dt>
              <dd className="font-medium text-slate-900">{user?.email || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-1">Phone</dt>
              <dd className="font-medium text-slate-900">{user?.phone || 'Not specified'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 mb-1">District</dt>
              <dd className="font-medium text-slate-900">{user?.district || 'Not specified'}</dd>
            </div>
          </dl>
        </section>
      </main>

      <Footer />
    </div>
  );
}
