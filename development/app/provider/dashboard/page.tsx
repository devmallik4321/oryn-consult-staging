import Link from 'next/link';
import { getAllBookings } from '@/lib/services/repository';

export const dynamic = 'force-dynamic';

export default async function ProviderDashboardPage() {
  const bookings = await getAllBookings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Provider Header */}
      <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
            Doctor Clinical Cockpit (PostgreSQL Real-Time)
          </span>
          <h1 className="text-3xl font-extrabold mt-2">Dr. Elena Rostova</h1>
          <p className="text-sm text-slate-400 mt-1">Senior Consultant Cardiologist • License DHA-P-004812 • Apex Healthcare</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm">
            ⚙️ Availability Rules
          </button>
          <button className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm">
            + New Prescription
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400">Total Bookings</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{bookings.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400">Total Consultations</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">142</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400">Escrow Revenue</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {bookings.reduce((sum, b) => sum + (b.amount || 0), 0)} AED
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <span className="text-xs font-semibold text-slate-400">Patient Rating</span>
          <p className="text-2xl font-bold text-emerald-600 mt-1">4.96 ★</p>
        </div>
      </div>

      {/* Main Schedule & Clinical Encounter Queue */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Patient Roster & Virtual Consultation Queue</h2>
          <span className="text-xs text-slate-500">Live Video Signaling Connected</span>
        </div>

        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900">
                    {b.status}
                  </span>
                  <span className="text-xs font-semibold text-slate-900">{b.customerName}</span>
                  <span className="text-xs text-slate-400">({b.customerEmail})</span>
                  <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                    Paid: {b.amount} {b.currency}
                  </span>
                </div>
                <p className="text-xs text-slate-600">📅 Scheduled: {new Date(b.scheduledAt).toUTCString()}</p>
                <p className="text-xs text-slate-500">Chief Complaint: {b.patientNotes || 'Follow-up consultation'}</p>
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={b.meetingRoomUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm"
                >
                  Start Consultation Room
                </a>
                <button className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold rounded-lg">
                  SOAP Notes
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
