import Link from 'next/link';
import { getAllProviders, getAllTenants } from '@/lib/services/repository';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const providers = await getAllProviders();
  const tenants = await getAllTenants();

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 text-center md:text-left">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-900 border border-blue-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Universal Multi-Tenant Telemedicine SaaS
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Instant Online Doctor Consultations & Expert Care.
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
              Connect with top licensed physicians across Cardiology, Dermatology, and Family Medicine in under 15 minutes. Secure WebRTC HD video, digital prescriptions, and transparent clinic pricing.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <Link
                href="/doctors"
                className="w-full sm:w-auto px-8 py-3.5 bg-blue-900 hover:bg-blue-800 text-white font-semibold rounded-xl shadow-md transition-all text-center"
              >
                Find & Book a Doctor
              </Link>
              <Link
                href="/customer/dashboard"
                className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold rounded-xl border border-slate-300 shadow-sm transition-all text-center"
              >
                Access Patient Portal
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 text-left">
              <div>
                <p className="text-2xl font-bold text-slate-900">100%</p>
                <p className="text-xs text-slate-500">PostgreSQL Persisted</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">&lt; 15 min</p>
                <p className="text-xs text-slate-500">Wait Times</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">10 Min</p>
                <p className="text-xs text-slate-500">Protected Slot Hold</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Quick Doctor Search</h3>
              <span className="text-xs font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Live Slots Available</span>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Medical Specialty</label>
                <select className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none">
                  <option value="">All Specialties</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="Family Medicine">Family Medicine</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Clinic / Organization</label>
                <select className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none">
                  <option value="">All Clinics</option>
                  {tenants.map(t => (
                    <option key={t.id} value={t.slug}>{t.name}</option>
                  ))}
                </select>
              </div>
              <Link
                href="/doctors"
                className="block w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg text-center shadow transition-all"
              >
                Search Available Doctors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Doctors Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Featured Healthcare Specialists</h2>
            <p className="text-sm text-slate-500">Verified clinical consultants available for video sessions today</p>
          </div>
          <Link href="/doctors" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
            View All ({providers.length}) →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {providers.map(({ provider, tenant }) => (
            <div key={provider.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-900 font-bold text-lg">
                    {provider.userName.split(' ')[1]?.[0] || 'D'}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {provider.specialization}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{provider.userName}</h3>
                <p className="text-xs text-slate-500 mb-2">{provider.title}</p>
                <p className="text-xs text-blue-800 font-medium mb-3">📍 {tenant.name}</p>
                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                  {provider.bio}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Starting from</span>
                  <span className="text-base font-bold text-slate-900">{provider.services[0]?.price || 250} {provider.services[0]?.currency || 'AED'}</span>
                </div>
                <Link
                  href={`/doctors/${provider.id}`}
                  className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white font-medium text-xs rounded-lg transition-colors"
                >
                  View Profile & Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
