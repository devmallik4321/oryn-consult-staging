'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DoctorBookingClient({
  provider,
  tenant
}: {
  provider: any;
  tenant: any;
}) {
  const [selectedServiceId, setSelectedServiceId] = useState(provider.services[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // Tomorrow
    return d.toISOString().split('T')[0];
  });
  const [slots, setSlots] = useState<any[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);

  // Hold State
  const [holdToken, setHoldToken] = useState<string | null>(null);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const [holdError, setHoldError] = useState<string | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  // Checkout Form State
  const [customerName, setCustomerName] = useState('Amina Khalil');
  const [customerEmail, setCustomerEmail] = useState('amina.k@demo.patient');
  const [customerPhone, setCustomerPhone] = useState('+971 50 123 4567');
  const [patientNotes, setPatientNotes] = useState('Hypertension follow-up and prescription review.');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<any>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const activeService = provider.services.find((s: any) => s.id === selectedServiceId) || provider.services[0];

  // Fetch real-time available slots from server engine
  useEffect(() => {
    if (!selectedServiceId || !selectedDate) return;

    setLoadingSlots(true);
    fetch(`/api/availability?providerId=${provider.id}&serviceId=${selectedServiceId}&date=${selectedDate}`)
      .then(res => res.json())
      .then(data => {
        setSlots(data.slots || []);
        setLoadingSlots(false);
      })
      .catch(() => {
        setLoadingSlots(false);
      });
  }, [provider.id, selectedServiceId, selectedDate]);

  // Hold Countdown Timer
  useEffect(() => {
    if (!holdExpiresAt) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setCountdown(remaining);
      if (remaining === 0) {
        setHoldToken(null);
        setHoldExpiresAt(null);
        setHoldError('Slot hold expired. Please select a time slot again.');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [holdExpiresAt]);

  const handleSelectSlot = async (slot: any) => {
    if (!slot.isAvailable) return;
    setSelectedSlot(slot);
    setHoldError(null);
    setCheckoutError(null);
    setIsHolding(true);

    try {
      const res = await fetch('/api/slots/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenant.id,
          providerId: provider.id,
          serviceId: activeService.id,
          slotStart: slot.slotStart,
          slotEnd: slot.slotEnd
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setHoldError(data.error || 'Failed to hold slot. It might be taken.');
        setSelectedSlot(null);
      } else {
        setHoldToken(data.holdToken);
        setHoldExpiresAt(data.expiresAt);
      }
    } catch (err: any) {
      setHoldError(err.message);
    } finally {
      setIsHolding(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!holdToken) return;

    setIsCheckingOut(true);
    setCheckoutError(null);

    const idempotencyKey = `idem_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    try {
      const res = await fetch('/api/bookings/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId: tenant.id,
          holdToken,
          customerName,
          customerEmail,
          customerPhone,
          patientNotes,
          idempotencyKey,
          simulatePaymentFailure: simulateFailure
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || 'Checkout transaction failed.');
      } else {
        setCheckoutResult(data);
      }
    } catch (err: any) {
      setCheckoutError(err.message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link href="/doctors" className="hover:underline">Doctors</Link>
        <span>/</span>
        <span className="text-slate-800 font-semibold">{provider.userName}</span>
      </nav>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col md:flex-row gap-8 items-start">
        <div className="w-24 h-24 rounded-2xl bg-blue-100 flex items-center justify-center text-blue-900 font-extrabold text-3xl shadow-inner shrink-0">
          {provider.userName.split(' ')[1]?.[0] || 'D'}
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{provider.userName}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Verified License: {provider.licenseNumber}
            </span>
          </div>

          <p className="text-base text-blue-800 font-medium">{provider.title}</p>
          <p className="text-sm text-slate-600">🏥 Affiliation: <span className="font-semibold text-slate-800">{tenant.name}</span></p>

          <div className="flex items-center gap-4 text-sm text-slate-600 pt-1">
            <span className="flex items-center gap-1 font-semibold text-slate-900">
              ⭐ {provider.rating} <span className="font-normal text-slate-500">({provider.reviewCount} reviews)</span>
            </span>
            <span>•</span>
            <span>{provider.experienceYears} Years Clinical Experience</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Services & Bio */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Clinical Background & Expertise</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {provider.bio}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Select Consultation Service</h2>
            <div className="space-y-3">
              {provider.services.map((svc: any) => {
                const isSelected = svc.id === selectedServiceId;
                return (
                  <div
                    key={svc.id}
                    onClick={() => { setSelectedServiceId(svc.id); setSelectedSlot(null); setHoldToken(null); }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{svc.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                      <span className="inline-block mt-2 text-xs font-semibold text-blue-700 bg-blue-100/60 px-2.5 py-0.5 rounded">
                        ⏱ {svc.durationMin} mins • HD Video SFU
                      </span>
                    </div>
                    <div className="text-right pl-4">
                      <p className="text-lg font-extrabold text-slate-900">{svc.price} {svc.currency}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Availability Engine & Slot Hold / Checkout */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Select Available Slot</h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); setHoldToken(null); }}
                className="text-xs font-medium px-2.5 py-1 border border-slate-300 rounded focus:ring-1 focus:ring-blue-600"
              />
            </div>

            {loadingSlots ? (
              <p className="text-xs text-slate-400 py-6 text-center">Calculating server availability slots...</p>
            ) : slots.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No available consultation hours on this date.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((s, idx) => {
                  const isChosen = selectedSlot?.slotStart === s.slotStart;
                  return (
                    <button
                      key={idx}
                      disabled={!s.isAvailable || isHolding}
                      onClick={() => handleSelectSlot(s)}
                      className={`p-2.5 rounded-lg text-xs font-semibold border transition-all ${
                        isChosen
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : s.isAvailable
                          ? 'border-slate-200 hover:border-blue-600 hover:bg-blue-50 text-slate-800'
                          : 'border-slate-100 bg-slate-100 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {s.displayTime}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Temporary Hold Countdown Notification */}
            {holdToken && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">⏱ Slot Held for 10 Minutes</span>
                  <span className="text-xs font-mono font-extrabold text-amber-700">
                    {Math.floor(countdown / 60)}:{(countdown % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                <p className="text-[11px] text-amber-800 leading-normal">
                  Slot reserved exclusively in PostgreSQL. Complete checkout before timer expires.
                </p>
              </div>
            )}

            {holdError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-medium text-rose-700">
                {holdError}
              </div>
            )}

            {/* Checkout Form Modal / Drawer */}
            {holdToken && !checkoutResult && (
              <form onSubmit={handleCheckout} className="border-t border-slate-100 pt-4 space-y-3">
                <h4 className="font-bold text-sm text-slate-900">Patient Intake & Checkout</h4>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email (For Video Link)</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Reason / Notes</label>
                  <textarea
                    rows={2}
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="simFail"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor="simFail" className="text-xs text-slate-500">
                    Simulate Payment Gateway Failure (Test Mode)
                  </label>
                </div>

                {checkoutError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition-all"
                >
                  {isCheckingOut ? 'Processing Escrow Payment...' : `Pay ${activeService.price} ${activeService.currency} & Confirm Appointment`}
                </button>
              </form>
            )}

            {/* Confirmed Booking Card */}
            {checkoutResult && (
              <div className="p-5 bg-emerald-50 border border-emerald-300 rounded-xl space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">✓</span>
                  <h4 className="font-bold text-sm text-emerald-900">Appointment Confirmed!</h4>
                </div>
                <p className="text-xs text-emerald-800">
                  Ref: <span className="font-mono font-bold">{checkoutResult.bookingId}</span>
                </p>
                <p className="text-xs text-slate-600">
                  Payment Reference: <span className="font-mono text-slate-800">{checkoutResult.paymentRef}</span>
                </p>
                <div className="pt-2">
                  <Link
                    href="/customer/dashboard"
                    className="block w-full py-2 bg-blue-900 hover:bg-blue-800 text-white font-bold text-xs rounded-lg text-center"
                  >
                    View in Patient Portal →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
