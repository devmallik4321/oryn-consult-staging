export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-base">
              O
            </div>
            <span className="font-bold text-lg text-white">ORYN CONSULT</span>
          </div>
          <p className="text-sm leading-relaxed text-slate-400">
            Universal Appointment, Booking, Payment & Online Consultation SaaS Platform. Healthcare-first with multi-tenant white-label architecture.
          </p>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-4">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/doctors" className="hover:text-white">Doctor Directory</a></li>
            <li><a href="/customer/dashboard" className="hover:text-white">Patient Dashboard</a></li>
            <li><a href="/provider/dashboard" className="hover:text-white">Doctor Cockpit</a></li>
            <li><a href="/admin/dashboard" className="hover:text-white">Tenant Admin</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-4">Clinical Capabilities</h4>
          <ul className="space-y-2 text-sm">
            <li>WebRTC LiveKit SFU Video</li>
            <li>SOAP Clinical Charting</li>
            <li>Digital PDF Prescriptions</li>
            <li>Automated WhatsApp Reminders</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white text-sm font-semibold mb-4">Compliance</h4>
          <p className="text-xs text-slate-400 leading-normal mb-2">
            Built with strict multi-tenant Row-Level Security, AES-256 data encryption at rest, and HIPAA/GDPR clinical audit trail standards.
          </p>
          <span className="inline-block px-2.5 py-1 text-xs font-medium text-emerald-400 bg-emerald-950/60 rounded border border-emerald-800">
            DHA & DOH Ready
          </span>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-slate-800 text-center text-xs text-slate-500">
        © 2026 ORYN CONSULT. All rights reserved. Commercial Multi-Tenant Telemedicine SaaS.
      </div>
    </footer>
  );
}
