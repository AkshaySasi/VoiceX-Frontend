import { useState, useCallback, useEffect, useRef } from 'react';
import { RemoteTrack } from 'livekit-client';
import {
  getLiveKitService,
  resetLiveKitService,
  CallStatus,
  TranscriptMessage,
  ToolCall,
  CallSummary,
  LiveKitConfig,
} from '@/lib/livekit';

export interface UseCallReturn {
  // State
  status: CallStatus;
  transcript: TranscriptMessage[];
  toolCalls: ToolCall[];
  summary: CallSummary | null;
  latency: number;
  audioLevel: number;
  isMuted: boolean;
  videoTrack: RemoteTrack | null;
  error: Error | null;

  // Actions
  startCall: (config: LiveKitConfig) => Promise<void>;
  endCall: () => Promise<void>;
  toggleMute: () => Promise<void>;
  clearError: () => void;
}

export function useCall(): UseCallReturn {
  const [status, setStatus] = useState<CallStatus>('idle');
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([]);
  const [summary, setSummary] = useState<CallSummary | null>(null);
  const [latency, setLatency] = useState<number>(0);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [videoTrack, setVideoTrack] = useState<RemoteTrack | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const serviceRef = useRef(getLiveKitService());

  // Set up callbacks
  useEffect(() => {
    const service = serviceRef.current;

    service.setCallbacks({
      onStatusChange: setStatus,
      onTranscript: (message) => {
        setTranscript((prev) => [...prev, message]);
      },
      onToolCall: (toolCall) => {
        setToolCalls((prev) => [...prev, toolCall]);
      },
      onToolCallUpdate: (id, update) => {
        setToolCalls((prev) =>
          prev.map((tc) => (tc.id === id ? { ...tc, ...update } : tc))
        );
      },
      onSummary: setSummary,
      onLatencyUpdate: setLatency,
      onAudioLevel: setAudioLevel,
      onError: setError,
      onVideoTrack: setVideoTrack,
      onAudioTrack: () => {}, // Audio is auto-attached in service
    });

    return () => {
      // Clean up on unmount
      resetLiveKitService();
    };
  }, []);

  const startCall = useCallback(async (config: LiveKitConfig) => {
    setError(null);
    setTranscript([]);
    setToolCalls([]);
    setSummary(null);
    setLatency(0);
    setAudioLevel(0);
    setIsMuted(false);
    setVideoTrack(null);

    try {
      await serviceRef.current.connect(config);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to start call'));
    }
  }, []);

  const endCall = useCallback(async () => {
    await serviceRef.current.disconnect();
    setStatus('disconnected');
  }, []);

  const toggleMute = useCallback(async () => {
    const newMuteState = await serviceRef.current.toggleMute();
    setIsMuted(!newMuteState);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    status,
    transcript,
    toolCalls,
    summary,
    latency,
    audioLevel,
    isMuted,
    videoTrack,
    error,
    startCall,
    endCall,
    toggleMute,
    clearError,
  };
}
