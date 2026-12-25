import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role === 'admin') {
        navigate(fromPath && fromPath.startsWith('/admin') ? fromPath : '/admin/dashboard', { replace: true });
      } else {
        navigate(fromPath && !fromPath.startsWith('/admin') ? fromPath : '/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="lg:col-span-5 bg-red-600 text-white p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <Link to="/" className="w-10 h-10 bg-white rounded-lg flex items-center justify-center mb-10">
            <svg className="w-5 h-5 fill-red-600" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-3">
            Direct physical aid
          </h1>
          <p className="text-sm text-white/85 leading-relaxed max-w-sm mb-10">
            Request essential physical goods or donate to verified community drives across Nepal
          </p>
          <ul className="space-y-3 text-sm font-medium text-white/95">
            {['Admin-verified requests', 'Donate partial or full quantities', '72-hour tracked delivery'].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-md bg-white/15 text-white inline-flex items-center justify-center text-xs">&#10003;</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/75 mt-10">NepalPulse &middot; Physical goods only</p>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-sm">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-6 cursor-pointer transition-colors"
          >
            &larr; Back
          </button>
          <h2 className="text-2xl font-semibold text-slate-900">Log in</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Sign in to your NepalPulse account</p>

          {error && (
            <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="loginEmail" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                id="loginEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm text-slate-900 focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="loginPassword" className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="loginPassword"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="w-full px-3.5 py-2.5 pr-14 rounded-lg border border-slate-900/15 text-sm text-slate-900 focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-11 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            New to NepalPulse?{' '}
            <Link to="/register" className="font-medium text-slate-900 hover:text-red-600">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
