import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar.jsx';
import Footer from '../../components/Footer.jsx';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-20 sm:py-28 text-center max-w-4xl mx-auto w-full">
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-[1.08] mb-5">
          Connecting Needs with <span className="text-red-600">Kindness</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-xl mb-8 leading-relaxed">
          Verified physical-item donations connecting Nepali communities in need with local donors
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mb-16">
          <Link
            to="/requests"
            className="w-full sm:w-auto min-h-11 px-6 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 inline-flex items-center justify-center gap-2 transition-colors"
          >
            Browse Requests <span>&rarr;</span>
          </Link>
          <Link
            to="/create-request"
            className="w-full sm:w-auto min-h-11 px-6 py-2.5 rounded-lg bg-white border border-slate-900/10 text-slate-900 text-sm font-medium hover:bg-slate-50 inline-flex items-center justify-center transition-colors"
          >
            Request Help
          </Link>
        </div>

        <section
          aria-label="Platform highlights"
          className="w-full bg-white border border-slate-900/[0.08] rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-900/[0.06]"
        >
          <div className="p-6">
            <div className="text-2xl font-semibold text-red-600 tabular-nums">100%</div>
            <div className="text-sm text-slate-500 mt-1">Physical goods only</div>
          </div>
          <div className="p-6">
            <div className="text-2xl font-semibold text-slate-900">Admin Verified</div>
            <div className="text-sm text-slate-500 mt-1">Evidence reviewed privately</div>
          </div>
          <div className="p-6">
            <div className="text-2xl font-semibold text-emerald-700">72 Hours</div>
            <div className="text-sm text-slate-500 mt-1">Delivery commitment window</div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
