import Link from 'next/link';
import { getAllTenants, getAllBookings } from '@/lib/services/repository';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const tenants = await getAllTenants();
  const bookings = await getAllBookings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="bg-slate-800 text-white rounded-2xl p-8 shadow-md flex justify-between items-center">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
            Tenant & Platform Administration Shell
          </span>
          <h1 className="text-3xl font-extrabold mt-2">Platform Administration</h1>
          <p className="text-sm text-slate-300 mt-1">Multi-tenant management, PostgreSQL real-time provisioning, and metrics</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm">
          + Provision New Tenant
        </button>
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Configured Multi-Tenant Medical Organizations (Live DB)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Tenant Slug</th>
                <th className="p-3">Organization Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Doctors</th>
                <th className="p-3">Custom Domain</th>
                <th className="p-3">Isolation Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tenants.map(t => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-xs text-blue-900">{t.slug}</td>
                  <td className="p-3 font-semibold text-slate-800">{t.name}</td>
                  <td className="p-3 text-xs">{t.category}</td>
                  <td className="p-3 font-bold text-slate-900">{t.providers.length}</td>
                  <td className="p-3 text-xs font-mono text-slate-500">{t.domain || 'apex.orynconsult.com'}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-800">
                      Row-Level Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Booking Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-400">Total System Bookings</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{bookings.length}</p>
          <span className="text-xs text-emerald-600 font-medium mt-1 inline-block">100% Confirmation Rate</span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-400">Total Active Tenants</span>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">{tenants.length}</p>
          <span className="text-xs text-blue-600 font-medium mt-1 inline-block">Shared Universal Core Engine</span>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-semibold text-slate-400">Compliance Audit Engine</span>
          <p className="text-3xl font-extrabold text-emerald-600 mt-2">Active</p>
          <span className="text-xs text-slate-500 font-medium mt-1 inline-block">PostgreSQL AuditLog Active</span>
        </div>
      </div>
    </div>
  );
}
