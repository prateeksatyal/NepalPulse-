import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isBrowse = location.pathname === '/requests' || location.pathname.startsWith('/requests/');
  const isHowItWorks = location.pathname === '/about' && location.hash === '#how-it-works';
  const isAbout = location.pathname === '/about' && location.hash !== '#how-it-works';
  const isMyDonations = location.pathname === '/my-donations' || location.pathname === '/donation-receipt';
  const isMyRequests = location.pathname === '/my-requests' || location.pathname === '/create-request' || location.pathname === '/edit-request';
  const isProfile = location.pathname === '/profile';

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = (active) =>
    `px-2.5 py-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
      active ? 'text-red-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-900/[0.08]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white shrink-0">
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <span className="text-base font-semibold tracking-tight text-slate-900">
            Nepal<span className="text-red-600">Pulse</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-2" aria-label="Primary navigation">
          <Link to="/" className={navLinkClass(isHome)}>Home</Link>
          <Link to="/requests" className={navLinkClass(isBrowse)}>Browse Requests</Link>
          <Link to="/about#how-it-works" className={navLinkClass(isHowItWorks)}>How It Works</Link>
          <Link to="/about" className={navLinkClass(isAbout)}>About</Link>
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <Link to="/my-donations" className={navLinkClass(isMyDonations)}>
                My Donations
              </Link>
              <Link to="/my-requests" className={navLinkClass(isMyRequests)}>
                My Requests
              </Link>
              <Link to="/profile" className={navLinkClass(isProfile)}>
                {user.full_name || 'Profile'}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin/dashboard" className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 whitespace-nowrap">
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-900/10 text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap">
                Log in
              </Link>
              <Link to="/register" className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 text-white hover:bg-red-700 whitespace-nowrap transition-colors">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-900/10 bg-white text-slate-900 cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            {mobileOpen ? (
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" d="M3 6h18M3 12h18M3 18h18" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-900/[0.08] bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className={`${navLinkClass(isHome)} min-h-11 flex items-center`}>Home</Link>
            <Link to="/requests" onClick={() => setMobileOpen(false)} className={`${navLinkClass(isBrowse)} min-h-11 flex items-center`}>Browse Requests</Link>
            <Link to="/about#how-it-works" onClick={() => setMobileOpen(false)} className={`${navLinkClass(isHowItWorks)} min-h-11 flex items-center`}>How It Works</Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className={`${navLinkClass(isAbout)} min-h-11 flex items-center`}>About</Link>
          </div>
          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link to="/my-donations" onClick={() => setMobileOpen(false)} className="px-3.5 min-h-11 inline-flex items-center text-sm font-medium rounded-lg border border-slate-900/10 text-slate-800">My Donations</Link>
                <Link to="/my-requests" onClick={() => setMobileOpen(false)} className="px-3.5 min-h-11 inline-flex items-center text-sm font-medium rounded-lg border border-slate-900/10 text-slate-800">My Requests</Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-3.5 min-h-11 inline-flex items-center text-sm font-medium rounded-lg border border-slate-900/10 text-slate-800">Profile</Link>
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)} className="px-3.5 min-h-11 inline-flex items-center text-sm font-medium rounded-lg bg-slate-900 text-white">Admin</Link>
                )}
                <button type="button" onClick={handleLogout} className="px-4 min-h-11 inline-flex items-center text-sm font-medium rounded-lg bg-red-600 text-white cursor-pointer">Log Out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="px-4 min-h-11 inline-flex items-center text-sm font-medium rounded-lg border border-slate-900/10 text-slate-800">Log in</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="px-4 min-h-11 inline-flex items-center text-sm font-medium rounded-lg bg-red-600 text-white">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
