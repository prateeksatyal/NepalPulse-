import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-900/[0.08] text-slate-500 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <span className="w-2 h-2 rounded-full bg-red-600" aria-hidden="true" />
          <span>NepalPulse</span>
          <span className="text-slate-400 font-normal">&middot; Physical goods only</span>
        </div>
        <ul className="flex flex-wrap gap-5">
          <li><Link to="/" className="hover:text-slate-900 transition-colors">Home</Link></li>
          <li><Link to="/requests" className="hover:text-slate-900 transition-colors">Browse Requests</Link></li>
          <li><Link to="/about#how-it-works" className="hover:text-slate-900 transition-colors">How It Works</Link></li>
          <li><Link to="/about" className="hover:text-slate-900 transition-colors">About</Link></li>
        </ul>
      </div>
    </footer>
  );
}
