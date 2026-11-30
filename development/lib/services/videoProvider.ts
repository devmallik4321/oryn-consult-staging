// Provider-neutral video consultation service abstraction and WebRTC signaling

export interface VideoParticipantToken {
  token: string;
  roomName: string;
  participantId: string;
  role: 'PROVIDER' | 'CUSTOMER';
  provider: 'WEBRTC_NATIVE' | 'LIVEKIT';
  expiresAt: string;
}

export interface IVideoProvider {
  name: string;
  createRoom(roomName: string, metadata?: Record<string, any>): Promise<{ roomName: string; createdAt: Date }>;
  generateParticipantToken(params: {
    roomName: string;
    participantId: string;
    participantName: string;
    role: 'PROVIDER' | 'CUSTOMER';
  }): Promise<VideoParticipantToken>;
  endRoom(roomName: string): Promise<boolean>;
}

// In-memory WebRTC Signal Store for peer negotiation (SDP Offers/Answers & ICE Candidates)
interface SignalMessage {
  id: string;
  from: string;
  to?: string;
  type: 'offer' | 'answer' | 'ice-candidate';
  payload: any;
  timestamp: number;
}

const activeSignals: Record<string, SignalMessage[]> = {};

export class NativeWebRTCProvider implements IVideoProvider {
  name = 'WEBRTC_NATIVE';

  async createRoom(roomName: string, metadata?: Record<string, any>) {
    if (!activeSignals[roomName]) {
      activeSignals[roomName] = [];
    }
    return { roomName, createdAt: new Date() };
  }

  async generateParticipantToken(params: {
    roomName: string;
    participantId: string;
    participantName: string;
    role: 'PROVIDER' | 'CUSTOMER';
  }): Promise<VideoParticipantToken> {
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(); // 2 hours
    const token = `webrtc_${Buffer.from(JSON.stringify({
      room: params.roomName,
      user: params.participantId,
      name: params.participantName,
      role: params.role,
      exp: expiresAt
    })).toString('base64')}`;

    return {
      token,
      roomName: params.roomName,
      participantId: params.participantId,
      role: params.role,
      provider: 'WEBRTC_NATIVE',
      expiresAt
    };
  }

  async endRoom(roomName: string): Promise<boolean> {
    delete activeSignals[roomName];
    return true;
  }
}

export class LiveKitProvider implements IVideoProvider {
  name = 'LIVEKIT';
  private apiKey: string;
  private apiSecret: string;
  private serverUrl: string;

  constructor() {
    this.apiKey = process.env.LIVEKIT_API_KEY || '';
    this.apiSecret = process.env.LIVEKIT_API_SECRET || '';
    this.serverUrl = process.env.LIVEKIT_URL || '';
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiSecret && this.serverUrl);
  }

  async createRoom(roomName: string) {
    if (!this.isConfigured()) {
      throw new Error('LIVEKIT_CREDENTIALS_REQUIRED: LiveKit API credentials are not configured in environment.');
    }
    return { roomName, createdAt: new Date() };
  }

  async generateParticipantToken(params: {
    roomName: string;
    participantId: string;
    participantName: string;
    role: 'PROVIDER' | 'CUSTOMER';
  }): Promise<VideoParticipantToken> {
    if (!this.isConfigured()) {
      throw new Error('LIVEKIT_CREDENTIALS_REQUIRED: LiveKit API credentials are not configured in environment.');
    }
    return {
      token: `lk_mock_token_${params.participantId}`,
      roomName: params.roomName,
      participantId: params.participantId,
      role: params.role,
      provider: 'LIVEKIT',
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    };
  }

  async endRoom(roomName: string): Promise<boolean> {
    return true;
  }
}

// Global Video Provider Manager
export function getVideoProvider(): IVideoProvider {
  // If LiveKit credentials exist in env, use LiveKit; otherwise default to self-contained WebRTC Native
  if (process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET) {
    return new LiveKitProvider();
  }
  return new NativeWebRTCProvider();
}

// In-Memory WebRTC Signaler Helpers
export function postSignal(roomName: string, signal: Omit<SignalMessage, 'id' | 'timestamp'>) {
  if (!activeSignals[roomName]) {
    activeSignals[roomName] = [];
  }
  const message: SignalMessage = {
    ...signal,
    id: `sig_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: Date.now()
  };
  activeSignals[roomName].push(message);
  // Keep last 100 signals
  if (activeSignals[roomName].length > 100) {
    activeSignals[roomName].shift();
  }
  return message;
}

export function getSignals(roomName: string, since: number = 0, forParticipant?: string) {
  const signals = activeSignals[roomName] || [];
  return signals.filter(s => s.timestamp > since && (!s.to || s.to === forParticipant || s.from === forParticipant));
}
