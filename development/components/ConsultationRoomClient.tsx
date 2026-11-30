'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Send, Paperclip, FileText, CheckCircle2 } from 'lucide-react';

interface ConsultationRoomProps {
  bookingId: string;
  userId: string;
  userRole: 'PROVIDER' | 'CUSTOMER';
  participantName: string;
}

export default function ConsultationRoomClient({
  bookingId,
  userId,
  userRole,
  participantName
}: ConsultationRoomProps) {
  const [session, setSession] = useState<any>(null);
  const [tokenData, setTokenData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Media Controls
  const [cameraActive, setCameraActive] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Chat & Docs
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [documents, setDocuments] = useState<any[]>([]);

  // Clinical Workspace (Provider only)
  const [soap, setSoap] = useState({
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
    diagnosisCode: 'Z00.00'
  });
  const [soapSaved, setSoapSaved] = useState(false);
  const [soapFinalized, setSoapFinalized] = useState(false);

  // Prescription (Provider only)
  const [meds, setMeds] = useState([
    { name: 'Amoxicillin', dosage: '500mg', route: 'Oral', frequency: 'TDS (3x/day)', duration: '7 days', instructions: 'Take after meals' }
  ]);
  const [prescSigned, setPrescSigned] = useState(false);

  // Join Consultation Room
  useEffect(() => {
    async function initRoom() {
      try {
        const res = await fetch('/api/consultation/room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bookingId, userId, userRole })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to join room');
        setSession(data.session);
        setTokenData(data.tokenData);

        // Fetch initial messages & documents
        loadMessages();
        loadDocuments();
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    initRoom();
  }, [bookingId, userId, userRole]);

  // WebRTC Camera/Mic Stream Setup
  useEffect(() => {
    async function startMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (e) {
        console.warn('Local media access simulation fallback', e);
      }
    }
    startMedia();
  }, []);

  const toggleCamera = () => {
    setCameraActive(!cameraActive);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(t => t.enabled = !cameraActive);
    }
  };

  const toggleMic = () => {
    setMicActive(!micActive);
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(t => t.enabled = !micActive);
    }
  };

  const loadMessages = async () => {
    try {
      const res = await fetch(`/api/consultation/chat?bookingId=${bookingId}&userId=${userId}`);
      const data = await res.json();
      if (data.success) setMessages(data.messages);
    } catch (e) {}
  };

  const loadDocuments = async () => {
    try {
      const res = await fetch(`/api/consultation/documents?bookingId=${bookingId}&userId=${userId}`);
      const data = await res.json();
      if (data.success) setDocuments(data.documents);
    } catch (e) {}
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      const res = await fetch('/api/consultation/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, senderId: userId, content: newMessage.trim() })
      });
      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, data.message]);
        setNewMessage('');
      }
    } catch (e) {}
  };

  const handleSaveSOAP = async (finalize: boolean = false) => {
    try {
      const res = await fetch('/api/consultation/clinical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'soap',
          bookingId,
          providerUserId: userId,
          soap,
          finalize
        })
      });
      const data = await res.json();
      if (data.success) {
        setSoapSaved(true);
        if (finalize) setSoapFinalized(true);
      }
    } catch (e) {}
  };

  const handleSignPrescription = async () => {
    try {
      const res = await fetch('/api/consultation/clinical', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'prescription',
          bookingId,
          providerUserId: userId,
          patientName: 'Verified Patient',
          medications: meds,
          notes: 'Take full course as prescribed.',
          sign: true
        })
      });
      const data = await res.json();
      if (data.success) setPrescSigned(true);
    } catch (e) {}
  };

  const handleCompleteEncounter = async () => {
    if (!confirm('Are you sure you want to officially complete this clinical consultation encounter?')) return;
    try {
      const res = await fetch('/api/consultation/room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          userId,
          action: 'update_state',
          targetState: 'COMPLETED'
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Consultation encounter marked COMPLETED.');
        window.location.href = '/provider/dashboard';
      }
    } catch (e) {}
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-400"></div>
        <span className="ml-4 text-lg">Authorizing media room connection...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white p-4">
        <div className="bg-red-900/50 border border-red-500 rounded-xl p-6 max-w-md text-center">
          <h2 className="text-xl font-bold mb-2">Access Blocked</h2>
          <p className="text-slate-300 mb-4">{error}</p>
          <a href="/" className="inline-block px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm">Return Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/80 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <div>
            <h1 className="font-semibold text-sm sm:text-base">ORYN Real-Time Video Consultation</h1>
            <p className="text-xs text-slate-400">Room: {session?.roomName} | Provider: {tokenData?.provider}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 font-mono text-teal-400">
            {userRole}: {participantName}
          </span>
          {userRole === 'PROVIDER' && (
            <button
              onClick={handleCompleteEncounter}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold rounded-lg shadow-sm"
            >
              Finalize Encounter
            </button>
          )}
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Video Area (Col 7 or 8) */}
        <div className={`flex flex-col ${userRole === 'PROVIDER' ? 'lg:col-span-7' : 'lg:col-span-8'} p-4 bg-slate-950 border-r border-slate-800`}>
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 min-h-[360px]">
            {/* Remote Feed */}
            <div className="relative rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
              <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 bg-black/60 px-2 py-1 rounded text-xs text-slate-300">
                {userRole === 'PROVIDER' ? 'Patient Video' : 'Doctor Video'}
              </div>
            </div>

            {/* Local Feed */}
            <div className="relative rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
              <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 bg-black/60 px-2 py-1 rounded text-xs text-slate-300">
                You ({participantName})
              </div>
            </div>
          </div>

          {/* Call Controls */}
          <div className="h-20 flex items-center justify-center space-x-4 mt-4">
            <button
              onClick={toggleMic}
              className={`p-3.5 rounded-full ${micActive ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'}`}
            >
              {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleCamera}
              className={`p-3.5 rounded-full ${cameraActive ? 'bg-slate-800 hover:bg-slate-700 text-white' : 'bg-red-600 text-white'}`}
            >
              {cameraActive ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
            </button>
            <a
              href="/"
              className="p-3.5 rounded-full bg-red-600 hover:bg-red-500 text-white"
            >
              <PhoneOff className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Sidebar Workspace: Provider SOAP or Patient Chat */}
        <div className={`${userRole === 'PROVIDER' ? 'lg:col-span-5' : 'lg:col-span-4'} flex flex-col bg-slate-900 overflow-y-auto`}>
          {userRole === 'PROVIDER' ? (
            <div className="p-4 space-y-5">
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-base font-bold text-teal-400">Clinical SOAP Documentation</h2>
                <p className="text-xs text-slate-400">Provider controlled encounter records & prescriptions</p>
              </div>

              {/* SOAP Form */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Subjective (Patient Symptoms & History)</label>
                  <textarea
                    rows={2}
                    value={soap.subjective}
                    onChange={e => setSoap({ ...soap, subjective: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:border-teal-500"
                    placeholder="E.g., Patient reports 3 days of productive cough and fever..."
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Objective (Observations & Vitals)</label>
                  <textarea
                    rows={2}
                    value={soap.objective}
                    onChange={e => setSoap({ ...soap, objective: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:border-teal-500"
                    placeholder="E.g., Temp: 38.2 C, HR: 82, clear chest sounds on exam..."
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Assessment (Clinical Impression & ICD-10)</label>
                  <textarea
                    rows={2}
                    value={soap.assessment}
                    onChange={e => setSoap({ ...soap, assessment: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:border-teal-500"
                    placeholder="E.g., Acute Upper Respiratory Tract Infection (J06.9)"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Plan (Treatment & Follow-up)</label>
                  <textarea
                    rows={2}
                    value={soap.plan}
                    onChange={e => setSoap({ ...soap, plan: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white focus:border-teal-500"
                    placeholder="E.g., Rest, oral hydration, supportive medication. Follow up in 5 days."
                  />
                </div>

                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={() => handleSaveSOAP(false)}
                    className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg border border-slate-700"
                  >
                    Save Draft Notes
                  </button>
                  <button
                    onClick={() => handleSaveSOAP(true)}
                    className="flex-1 py-1.5 bg-teal-600 hover:bg-teal-500 text-xs font-semibold rounded-lg"
                  >
                    {soapFinalized ? 'Signed & Locked' : 'Sign & Finalize SOAP'}
                  </button>
                </div>
                {soapSaved && <p className="text-[11px] text-emerald-400">✓ Notes updated in PostgreSQL encounter store.</p>}
              </div>

              {/* Digital Prescription */}
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <h3 className="text-xs font-bold text-teal-400">Prescription Draft</h3>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-1.5 text-xs">
                  <div className="font-semibold text-slate-200">Rx: {meds[0].name} ({meds[0].dosage})</div>
                  <div className="text-slate-400">Sig: {meds[0].frequency} for {meds[0].duration}</div>
                  <div className="text-slate-500 text-[11px]">{meds[0].instructions}</div>
                </div>
                <button
                  onClick={handleSignPrescription}
                  disabled={prescSigned}
                  className={`w-full py-1.5 rounded-lg text-xs font-semibold ${prescSigned ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
                >
                  {prescSigned ? '✓ Digital Prescription Signed by Attending Physician' : 'Provider Sign-Off Prescription'}
                </button>
              </div>
            </div>
          ) : (
            /* Patient In-Call Chat & Shared Files */
            <div className="flex flex-col h-full p-4">
              <div className="border-b border-slate-800 pb-3 mb-3">
                <h2 className="text-base font-bold text-teal-400">Consultation Chat</h2>
                <p className="text-xs text-slate-400">End-to-end scoped conversation with attending doctor</p>
              </div>

              {/* Messages list */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-8">No messages yet. Send a message to your doctor below.</p>
                ) : (
                  messages.map(msg => (
                    <div
                      key={msg.id}
                      className={`p-2.5 rounded-xl text-xs max-w-[85%] ${msg.senderId === userId ? 'ml-auto bg-teal-600 text-white' : 'bg-slate-800 text-slate-200'}`}
                    >
                      <div className="text-[10px] opacity-75 font-medium mb-0.5">{msg.sender?.name || 'User'}</div>
                      <div>{msg.content}</div>
                    </div>
                  ))
                )}
              </div>

              {/* Input */}
              <form onSubmit={handleSendMessage} className="mt-3 flex space-x-2 pt-2 border-t border-slate-800">
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type message to doctor..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:border-teal-500"
                />
                <button type="submit" className="px-3 py-2 bg-teal-600 hover:bg-teal-500 rounded-lg text-white">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
