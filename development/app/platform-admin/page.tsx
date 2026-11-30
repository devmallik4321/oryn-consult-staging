import React from 'react';
import { prisma } from '@/lib/prisma';
import { Building2, Users, Calendar, DollarSign, ShieldAlert, CheckCircle, Briefcase, GraduationCap, Scale, Stethoscope } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PlatformAdminDashboard() {
  const tenants = await prisma.tenant.findMany({
    include: {
      branding: true,
      providerProfiles: true,
      serviceOfferings: true
    },
    orderBy: { createdAt: 'desc' }
  });

  const ledger = await prisma.ledgerTransaction.findMany();
  const grossVolume = ledger.reduce((acc, t) => acc + t.grossAmount, 0);
  const platformRevenue = ledger.reduce((acc, t) => acc + t.platformFee, 0);
  const totalBookings = await prisma.booking.count();
  const totalProviders = await prisma.providerProfile.count();

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 px-8 py-5 flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <span className="px-2.5 py-1 rounded bg-teal-500/20 text-teal-400 font-mono text-xs font-bold border border-teal-500/30">
              SUPER ADMIN
            </span>
            <h1 className="text-xl font-bold">ORYN CONSULT | Global SaaS Administration</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">Multi-tenant fleet management, cross-vertical analytics & white-label control</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">Environment: <span className="text-emerald-400 font-mono">STANDALONE PRODUCTION</span></div>
          <div className="text-xs text-slate-500">PostgreSQL Core Multi-Tenant Engine</div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 py-8 space-y-8">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Active SaaS Tenants</span>
              <Building2 className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-2xl font-bold">{tenants.length}</div>
            <div className="text-xs text-emerald-400 mt-1">100% Health Status</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Active Professionals</span>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold">{totalProviders}</div>
            <div className="text-xs text-slate-400 mt-1">Across 4 Verticals</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Gross Transaction Volume</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold">{grossVolume.toLocaleString()} AED</div>
            <div className="text-xs text-slate-400 mt-1">Ledger Audited</div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold">Platform Commission Retained</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold">{platformRevenue.toLocaleString()} AED</div>
            <div className="text-xs text-amber-400 mt-1">15% Standard SaaS Fee</div>
          </div>
        </div>

        {/* Tenant Fleet Management Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold">Registered Tenant Fleets</h2>
              <p className="text-xs text-slate-400">Independent business verticals running on shared ORYN Consult engine</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/50 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3 font-semibold">Tenant Name & Slug</th>
                  <th className="px-6 py-3 font-semibold">Vertical</th>
                  <th className="px-6 py-3 font-semibold">Branding Theme</th>
                  <th className="px-6 py-3 font-semibold">Providers</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Currency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {tenants.map(t => (
                  <tr key={t.id} className="hover:bg-slate-800/30">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-200">{t.name}</div>
                      <div className="text-slate-500 font-mono text-[11px]">{t.slug}.orynconsult.com</div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {t.vertical}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center space-x-2">
                        <div className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: t.primaryColor }}></div>
                        <span className="font-mono text-[11px] text-slate-400">{t.primaryColor}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-300 font-medium">
                      {t.providerProfiles.length} active
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 font-mono">
                      {t.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
