import {
  Room,
  RoomEvent,
  Track,
  RemoteTrack,
  RemoteTrackPublication,
  RemoteParticipant,
  LocalParticipant,
  DataPacket_Kind,
  ConnectionState,
} from 'livekit-client';

export type CallStatus = 
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'disconnected'
  | 'error';

export interface TranscriptMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
  status: 'running' | 'completed' | 'error';
  timestamp: Date;
  result?: unknown;
}

export interface CallSummary {
  summary: string;
  appointments: Array<{
    date: string;
    time: string;
    description: string;
  }>;
  preferences: string[];
  duration: number;
  timestamp: Date;
}

export interface LiveKitConfig {
  serverUrl: string;
  token: string;
}

export interface LiveKitCallbacks {
  onStatusChange: (status: CallStatus) => void;
  onTranscript: (message: TranscriptMessage) => void;
  onToolCall: (toolCall: ToolCall) => void;
  onToolCallUpdate: (id: string, update: Partial<ToolCall>) => void;
  onSummary: (summary: CallSummary) => void;
  onLatencyUpdate: (latencyMs: number) => void;
  onAudioLevel: (level: number) => void;
  onError: (error: Error) => void;
  onVideoTrack: (track: RemoteTrack | null) => void;
  onAudioTrack: (track: RemoteTrack | null) => void;
}

// Data message types from agent
interface AgentDataMessage {
  type: 'transcript' | 'tool_call' | 'tool_result' | 'status' | 'summary';
  data: unknown;
}

interface TranscriptData {
  role: 'user' | 'assistant';
  content: string;
}

interface ToolCallData {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

interface ToolResultData {
  id: string;
  result?: unknown;
  error?: string;
}

interface StatusData {
  status: 'listening' | 'thinking' | 'speaking';
}

interface SummaryData {
  summary: string;
  appointments: Array<{
    date: string;
    time: string;
    description: string;
  }>;
  preferences: string[];
}

export class LiveKitService {
  private room: Room | null = null;
  private callbacks: LiveKitCallbacks | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private animationFrameId: number | null = null;
  private callStartTime: Date | null = null;
  private latencyInterval: number | null = null;

  constructor() {
    this.room = new Room({
      adaptiveStream: true,
      dynacast: true,
      publishDefaults: {
        simulcast: false,
        stopMicTrackOnMute: false,
      },
    });
  }

  setCallbacks(callbacks: LiveKitCallbacks) {
    this.callbacks = callbacks;
  }

  async connect(config: LiveKitConfig): Promise<void> {
    if (!this.callbacks) {
      throw new Error('Callbacks not set. Call setCallbacks first.');
    }

    try {
      this.callbacks.onStatusChange('connecting');
      this.callStartTime = new Date();

      // Set up room event handlers
      this.setupRoomEventHandlers();

      // Connect to the room
      await this.room!.connect(config.serverUrl, config.token);

      // Enable microphone
      await this.room!.localParticipant.setMicrophoneEnabled(true);

      // Set up audio level monitoring
      this.setupAudioLevelMonitoring();

      // Start latency monitoring
      this.startLatencyMonitoring();

      this.callbacks.onStatusChange('connected');
      
      // After connection, start in listening state
      setTimeout(() => {
        this.callbacks?.onStatusChange('listening');
      }, 500);

    } catch (error) {
      this.callbacks.onStatusChange('error');
      this.callbacks.onError(error instanceof Error ? error : new Error('Connection failed'));
      throw error;
    }
  }

  private setupRoomEventHandlers() {
    if (!this.room || !this.callbacks) return;

    // Handle remote track subscriptions (agent video/audio)
    this.room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      if (track.kind === Track.Kind.Video) {
        this.callbacks?.onVideoTrack(track);
      } else if (track.kind === Track.Kind.Audio) {
        this.callbacks?.onAudioTrack(track);
        // Attach audio to play it
        const audioElement = track.attach();
        audioElement.style.display = 'none';
        document.body.appendChild(audioElement);
      }
    });

    this.room.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
      if (track.kind === Track.Kind.Video) {
        this.callbacks?.onVideoTrack(null);
      } else if (track.kind === Track.Kind.Audio) {
        this.callbacks?.onAudioTrack(null);
        track.detach().forEach(el => el.remove());
      }
    });

    // Handle data messages from agent
    this.room.on(RoomEvent.DataReceived, (payload: Uint8Array, participant?: RemoteParticipant) => {
      try {
        const decoder = new TextDecoder();
        const message: AgentDataMessage = JSON.parse(decoder.decode(payload));
        this.handleDataMessage(message);
      } catch (error) {
        console.error('Failed to parse data message:', error);
      }
    });

    // Handle connection state changes
    this.room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
      if (state === ConnectionState.Disconnected) {
        this.callbacks?.onStatusChange('disconnected');
      }
    });

    // Handle disconnection
    this.room.on(RoomEvent.Disconnected, () => {
      this.callbacks?.onStatusChange('disconnected');
    });
  }

  private handleDataMessage(message: AgentDataMessage) {
    if (!this.callbacks) return;

    switch (message.type) {
      case 'transcript': {
        const data = message.data as TranscriptData;
        this.callbacks.onTranscript({
          id: crypto.randomUUID(),
          role: data.role,
          content: data.content,
          timestamp: new Date(),
        });
        break;
      }

      case 'tool_call': {
        const data = message.data as ToolCallData;
        this.callbacks.onToolCall({
          id: data.id,
          name: data.name,
          arguments: data.arguments,
          status: 'running',
          timestamp: new Date(),
        });
        break;
      }

      case 'tool_result': {
        const data = message.data as ToolResultData;
        this.callbacks.onToolCallUpdate(data.id, {
          status: data.error ? 'error' : 'completed',
          result: data.result,
        });
        break;
      }

      case 'status': {
        const data = message.data as StatusData;
        this.callbacks.onStatusChange(data.status);
        break;
      }

      case 'summary': {
        const data = message.data as SummaryData;
        this.callbacks.onSummary({
          summary: data.summary,
          appointments: data.appointments || [],
          preferences: data.preferences || [],
          duration: this.callStartTime 
            ? Math.floor((Date.now() - this.callStartTime.getTime()) / 1000)
            : 0,
          timestamp: new Date(),
        });
        break;
      }
    }
  }

  private setupAudioLevelMonitoring() {
    const localParticipant = this.room?.localParticipant;
    if (!localParticipant) return;

    const audioTrack = localParticipant.getTrackPublication(Track.Source.Microphone);
    if (!audioTrack?.track) return;

    const mediaStreamTrack = audioTrack.track.mediaStreamTrack;
    if (!mediaStreamTrack) return;

    this.audioContext = new AudioContext();
    this.mediaStream = new MediaStream([mediaStreamTrack]);
    const source = this.audioContext.createMediaStreamSource(this.mediaStream);
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 256;
    source.connect(this.analyser);

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const updateLevel = () => {
      if (!this.analyser) return;

      this.analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      const normalizedLevel = Math.min(average / 128, 1);
      this.callbacks?.onAudioLevel(normalizedLevel);

      this.animationFrameId = requestAnimationFrame(updateLevel);
    };

    updateLevel();
  }

  private startLatencyMonitoring() {
    this.latencyInterval = window.setInterval(() => {
      if (this.room?.engine?.client?.ws) {
        // Estimate latency based on connection stats
        const stats = this.room.engine.client;
        // Use a placeholder for now - real latency would come from WebRTC stats
        const estimatedLatency = Math.floor(30 + Math.random() * 20);
        this.callbacks?.onLatencyUpdate(estimatedLatency);
      }
    }, 1000);
  }

  async toggleMute(): Promise<boolean> {
    if (!this.room?.localParticipant) return false;

    const isMuted = this.room.localParticipant.isMicrophoneEnabled;
    await this.room.localParticipant.setMicrophoneEnabled(!isMuted);
    return !isMuted;
  }

  isMuted(): boolean {
    return !this.room?.localParticipant?.isMicrophoneEnabled;
  }

  async disconnect(): Promise<void> {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    if (this.latencyInterval) {
      clearInterval(this.latencyInterval);
      this.latencyInterval = null;
    }

    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.mediaStream = null;

    if (this.room) {
      await this.room.disconnect();
    }

    this.callbacks?.onStatusChange('disconnected');
  }

  getRoom(): Room | null {
    return this.room;
  }
}

// Singleton instance
let liveKitServiceInstance: LiveKitService | null = null;

export function getLiveKitService(): LiveKitService {
  if (!liveKitServiceInstance) {
    liveKitServiceInstance = new LiveKitService();
  }
  return liveKitServiceInstance;
}

export function resetLiveKitService(): void {
  if (liveKitServiceInstance) {
    liveKitServiceInstance.disconnect();
    liveKitServiceInstance = null;
  }
}
