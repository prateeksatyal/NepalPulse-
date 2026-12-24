import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLayout({ title, subtitle, pendingCount = 0, children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const name = user?.full_name || 'Administrator';
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'AD';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const linkClass = (active) =>
    `group flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      active
        ? 'bg-[#C81E1E] text-white'
        : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
    }`;

  const iconClass = (active) =>
    `w-4 h-4 shrink-0 transition-colors ${
      active ? 'text-white' : 'text-[#94A3B8] group-hover:text-white'
    }`;

  const disabledItemClass =
    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#CBD5E1]/75 hover:bg-[#1E293B]/60 cursor-not-allowed';

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/45 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`${
          sidebarOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64 shadow-xl' : 'hidden'
        } lg:flex lg:static lg:w-60 bg-[#0F172A] text-[#CBD5E1] flex-col p-4 shrink-0 border-r border-[#1E293B]`}
        aria-label="Admin navigation"
      >
        <div className="flex items-center justify-between px-2 pb-5 mb-4 border-b border-[#1E293B]">
          <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-[#DC2626] rounded-lg flex items-center justify-center text-white shrink-0">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <div>
              <div className="text-sm font-semibold text-white leading-tight">
                Nepal<span className="text-[#F87171]">Pulse</span>
              </div>
              <div className="text-xs text-[#94A3B8]">Admin Console</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close admin menu"
            className="lg:hidden w-9 h-9 rounded-lg bg-[#1E293B] text-[#CBD5E1] hover:text-white inline-flex items-center justify-center cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div className="text-xs font-medium text-[#94A3B8] px-3 pb-2">Operations</div>
        <ul className="space-y-1 flex-1">
          <li>
            <Link to="/admin/dashboard" onClick={() => setSidebarOpen(false)} className={linkClass(location.pathname === '/admin/dashboard')}>
              <span className="flex items-center gap-2.5">
                <svg className={iconClass(location.pathname === '/admin/dashboard')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>
                Dashboard
              </span>
            </Link>
          </li>
          <li>
            <Link to="/admin/verifications" onClick={() => setSidebarOpen(false)} className={linkClass(location.pathname === '/admin/verifications')}>
              <span className="flex items-center gap-2.5">
                <svg className={iconClass(location.pathname === '/admin/verifications')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12l2 2 4-4" /><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                Pending Requests
              </span>
              <span className={`text-xs font-medium tabular-nums ${location.pathname === '/admin/verifications' ? 'text-white' : 'text-[#94A3B8]'}`}>
                {pendingCount}
              </span>
            </Link>
          </li>
          <li>
            <Link to="/requests" onClick={() => setSidebarOpen(false)} className={linkClass(false)}>
              <span className="flex items-center gap-2.5">
                <svg className={iconClass(false)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" /></svg>
                Browse Requests
              </span>
            </Link>
          </li>
          <li>
            <span aria-disabled="true" title="Currently unavailable" className={disabledItemClass}>
              <svg className="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 12v10H4V12" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" /></svg>
              Donations
            </span>
          </li>
          <li>
            <Link to="/admin/disputes" onClick={() => setSidebarOpen(false)} className={linkClass(location.pathname === '/admin/disputes')}>
              <span className="flex items-center gap-2.5">
                <svg className={iconClass(location.pathname === '/admin/disputes')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                Disputes
              </span>
            </Link>
          </li>
          <li>
            <span aria-disabled="true" title="Currently unavailable" className={disabledItemClass}>
              <svg className="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>
              Users
            </span>
          </li>
          <li>
            <span aria-disabled="true" title="Currently unavailable" className={disabledItemClass}>
              <svg className="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
              Reliability
            </span>
          </li>
          <li>
            <span aria-disabled="true" title="Currently unavailable" className={disabledItemClass}>
              <svg className="w-4 h-4 text-[#94A3B8] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3" /></svg>
              Settings
            </span>
          </li>
        </ul>

        <div className="border-t border-[#1E293B] pt-4 mt-4 px-2">
          <div className="text-xs font-medium text-white">{name}</div>
          <div className="text-xs text-[#94A3B8] break-all">{user?.email || ''}</div>
        </div>
      </aside>

      <main className="flex-1 min-w-0 px-4 sm:px-8 py-6 sm:py-8 max-w-6xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-900/[0.08]">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-h-11 px-3 rounded-lg border border-slate-900/10 bg-white text-sm font-medium text-slate-800 cursor-pointer shrink-0"
            >
              &#9776; Menu
            </button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
              {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="inline-flex items-center gap-2 text-sm">
              <span className="w-7 h-7 rounded-md bg-[#0F172A] text-white text-xs font-medium inline-flex items-center justify-center">
                {initials}
              </span>
              <span className="text-slate-700 font-medium">{name}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-900/10 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
