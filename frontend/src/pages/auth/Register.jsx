import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

const NEPAL_DISTRICTS = [
  'Achham', 'Arghakhanchi', 'Baglung', 'Baitadi', 'Bajhang', 'Bajura', 'Banke',
  'Bara', 'Bardiya', 'Bhaktapur', 'Bhojpur', 'Chitwan', 'Dadeldhura', 'Dailekh',
  'Dang', 'Darchula', 'Dhading', 'Dhankuta', 'Dhanusha', 'Dolakha', 'Dolpa',
  'Doti', 'Eastern Rukum', 'Gorkha', 'Gulmi', 'Humla', 'Ilam', 'Jajarkot',
  'Jhapa', 'Jumla', 'Kailali', 'Kalikot', 'Kanchanpur', 'Kapilvastu', 'Kaski',
  'Kathmandu', 'Kavrepalanchok', 'Khotang', 'Lalitpur', 'Lamjung', 'Mahottari',
  'Makwanpur', 'Manang', 'Morang', 'Mugu', 'Mustang', 'Myagdi', 'Nawalpur',
  'Nuwakot', 'Okhaldhunga', 'Palpa', 'Panchthar', 'Parasi', 'Parbat', 'Parsa',
  'Pyuthan', 'Ramechhap', 'Rasuwa', 'Rautahat', 'Rolpa', 'Rupandehi', 'Salyan',
  'Sankhuwasabha', 'Saptari', 'Sarlahi', 'Sindhuli', 'Sindhupalchok', 'Siraha',
  'Solukhumbu', 'Sunsari', 'Surkhet', 'Syangja', 'Tanahun', 'Taplejung',
  'Terhathum', 'Udayapur', 'Western Rukum'
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const passwordValid = hasMinLen && hasUpper && hasLower && hasNumber;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !district || !password || !confirmPassword) {
      setError('Complete all required fields before creating an account.');
      return;
    }
    if (!passwordValid) {
      setError('Password must be at least 8 characters with 1 uppercase letter, 1 lowercase letter, and 1 number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('You must accept the Terms and Conditions to continue.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        district
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
            One citizen account
          </h1>
          <p className="text-sm text-white/85 leading-relaxed max-w-sm mb-10">
            Request verified physical goods or donate items to neighbors in need
          </p>
          <ul className="space-y-3 text-sm font-medium text-white/95">
            {['Unified citizen access', 'Physical goods only', 'Private admin verification'].map((item) => (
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
          <h2 className="text-2xl font-semibold text-slate-900">Create account</h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">Join NepalPulse as a citizen</p>

          {error && (
            <div role="alert" className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="regName" className="block text-sm font-medium text-slate-700 mb-1.5">Full name</label>
              <input
                id="regName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Sita Sharma"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm text-slate-900 focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="regEmail" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input
                id="regEmail"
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
              <label htmlFor="regDistrict" className="block text-sm font-medium text-slate-700 mb-1.5">District</label>
              <select
                id="regDistrict"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm text-slate-900 bg-white focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
                required
              >
                <option value="" disabled>Select your district</option>
                {NEPAL_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="regPassword" className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  id="regPassword"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  autoComplete="new-password"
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

            <div>
              <label htmlFor="regConfirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">Confirm password</label>
              <input
                id="regConfirmPassword"
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-900/15 text-sm text-slate-900 focus:border-red-600 focus:ring-3 focus:ring-red-600/10 outline-none"
                required
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-red-600 focus:ring-red-600"
              />
              <span>
                I agree to the NepalPulse <Link to="/about" className="text-slate-900 font-medium underline hover:text-red-600">Terms and Conditions</Link> and confirm that all donations are physical goods only.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-11 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-60 cursor-pointer transition-colors"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-slate-900 hover:text-red-600">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
