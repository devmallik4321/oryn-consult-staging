import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-blue-900 flex items-center justify-center text-white font-bold text-lg shadow-sm">
            O
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">ORYN</span>
            <span className="font-light text-xl tracking-tight text-blue-700 ml-1">CONSULT</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="/doctors" className="hover:text-blue-900 transition-colors">Find a Doctor</Link>
          <Link href="/doctors?specialty=Cardiology" className="hover:text-blue-900 transition-colors">Specialties</Link>
          <Link href="/customer/dashboard" className="hover:text-blue-900 transition-colors">Patient Portal</Link>
          <Link href="/provider/dashboard" className="hover:text-blue-900 transition-colors">Doctor Workspace</Link>
          <Link href="/admin/dashboard" className="hover:text-blue-900 transition-colors">Administration</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/doctors"
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 rounded-lg shadow-sm transition-all"
          >
            Book Consultation
          </Link>
        </div>
      </div>
    </header>
  );
}
