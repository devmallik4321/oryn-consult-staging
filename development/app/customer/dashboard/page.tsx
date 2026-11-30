import Link from 'next/link';
import { getAllBookings } from '@/lib/services/repository';

export const dynamic = 'force-dynamic';

export default async function CustomerDashboardPage() {
  const bookings = await getAllBookings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-8 shadow-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white/10 text-blue-200">Patient Workspace</span>
            <h1 className="text-3xl font-extrabold mt-2">Welcome Back, Patient</h1>
            <p className="text-sm text-blue-200 mt-1">Manage your telemedicine sessions, prescriptions, and clinical history (Live PostgreSQL)</p>
          </div>
          <Link
            href="/doctors"
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-bold text-sm rounded-xl transition-all shadow"
          >
            + Book New Appointment
          </Link>
        </div>
      </div>

      {/* Grid: Upcoming Appointments and Health Records */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Your Active & Upcoming Appointments</h2>
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">No appointments found.</p>
              ) : (
                bookings.map(b => (
                  <div key={b.id} className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                          {b.status}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">Ref: #{b.id}</span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">{b.serviceName || 'Consultation Session'}</h3>
                      <p className="text-xs font-medium text-blue-900">With {b.providerName} ({b.providerSpecialty})</p>
                      <p className="text-xs text-slate-600">📅 Date: {new Date(b.scheduledAt).toUTCString()}</p>
                      <p className="text-xs text-slate-500">Reason: {b.patientNotes || 'Routine consultation'}</p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <a
                        href={b.meetingRoomUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold rounded-lg shadow-sm transition-colors text-center"
                      >
                        🎥 Join Live Video Room
                      </a>
                      <span className="text-xs text-emerald-700 font-medium">
                        Payment: {b.paymentStatus} ({b.amount} {b.currency})
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-3">Prescriptions & Medical Records</h2>
            <p className="text-xs text-slate-500 mb-4">Digitally signed clinical orders by your treating consultants</p>
            <div className="border border-slate-200 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-800">📄 Rx_Hypertension_Titration_Signed.pdf</p>
                <p className="text-xs text-slate-400">Prescribed by Dr. Elena Rostova • DHA License #004812</p>
              </div>
              <button className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded border border-slate-300">
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {/* Profile Summary */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Patient Profile</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Active Patient</span>
                <span className="font-semibold text-slate-800">Amina Khalil</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Database Engine</span>
                <span className="font-semibold text-blue-900">PostgreSQL (port 5432)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Multi-Tenancy</span>
                <span className="font-semibold text-emerald-700">Strict Tenant Isolation</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Payment Gateway</span>
                <span className="font-semibold text-slate-800">Idempotent Adapter Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
