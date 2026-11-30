'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DoctorsDirectoryClient({
  initialProviders,
  initialTenants
}: {
  initialProviders: any[];
  initialTenants: any[];
}) {
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedTenant, setSelectedTenant] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = initialProviders.filter(({ provider, tenant }) => {
    if (selectedSpecialty && provider.specialization !== selectedSpecialty) return false;
    if (selectedTenant && tenant.slug !== selectedTenant) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = provider.userName.toLowerCase().includes(q);
      const matchSpec = provider.specialization.toLowerCase().includes(q);
      const matchBio = provider.bio.toLowerCase().includes(q);
      if (!matchName && !matchSpec && !matchBio) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Verified Doctor & Consultant Directory</h1>
        <p className="text-sm text-slate-500 mt-1">Book appointments with board-certified clinical specialists across partner health systems</p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Search Doctor or Condition</label>
          <input
            type="text"
            placeholder="e.g. Elena, Heart, Eczema..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Medical Specialty</label>
          <select
            value={selectedSpecialty}
            onChange={(e) => setSelectedSpecialty(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          >
            <option value="">All Specialties</option>
            <option value="Cardiology">Cardiology</option>
            <option value="Dermatology">Dermatology</option>
            <option value="Family Medicine">Family Medicine</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Partner Clinic (Tenant)</label>
          <select
            value={selectedTenant}
            onChange={(e) => setSelectedTenant(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
          >
            <option value="">All Partner Clinics</option>
            {initialTenants.map((t: any) => (
              <option key={t.id} value={t.slug}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(({ provider, tenant }) => (
          <div key={provider.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-900 font-bold text-lg">
                  {provider.userName.split(' ')[1]?.[0] || 'D'}
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                  {provider.specialization}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900">{provider.userName}</h3>
              <p className="text-xs text-slate-500 mb-1">{provider.title}</p>
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span>⭐ {provider.rating} ({provider.reviewCount} reviews)</span>
                <span>•</span>
                <span>{provider.experienceYears} yrs exp</span>
              </div>
              <p className="text-xs text-emerald-700 font-medium mb-3">🏥 {tenant.name}</p>
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                {provider.bio}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 block">Consultation fee</span>
                <span className="text-base font-bold text-slate-900">{provider.services[0]?.price} {provider.services[0]?.currency}</span>
              </div>
              <Link
                href={`/doctors/${provider.id}`}
                className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white font-medium text-xs rounded-lg transition-colors"
              >
                Book Session
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
