import React, { useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff, Settings, Signal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCallContext } from '@/contexts/CallContext';
import { cn } from '@/lib/utils';
import { MicWaveform } from './AudioWaveform';
import { SettingsDialog } from './SettingsDialog';
import { getLiveKitToken } from '@/lib/api';
import { toast } from 'sonner';

interface CallControlsProps {
  className?: string;
}

export function CallControls({ className }: CallControlsProps) {
  const { status, isMuted, audioLevel, latency, startCall, endCall, toggleMute } = useCallContext();
  const [showSettings, setShowSettings] = useState(false);
  const [isRequestingToken, setIsRequestingToken] = useState(false);

  const isIdle = status === 'idle' || status === 'disconnected';
  const isConnecting = status === 'connecting';
  const isInCall = !isIdle && !isConnecting;
  const isBusy = isConnecting || status === 'thinking' || isRequestingToken;

  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return 'Start a conversation';
      case 'connecting':
        return 'Connecting to VoiceX...';
      case 'connected':
        return 'Connected';
      case 'listening':
        return 'Listening to you...';
      case 'thinking':
        return 'Processing...';
      case 'speaking':
        return 'VoiceX is speaking...';
      case 'disconnected':
        return 'Call ended';
      case 'error':
        return 'Connection error';
      default:
        return '';
    }
  };

  const handleStartCall = async () => {
    // Generate a unique user ID (in production, this would come from auth)
    const userId = `user-${Date.now()}`;

    setIsRequestingToken(true);

    try {
      // Get token from backend
      const tokenData = await getLiveKitToken(userId);

      // Start the call with backend-provided credentials
      await startCall({
        serverUrl: tokenData.server_url,
        token: tokenData.token,
      });
    } catch (error) {
      console.error('Failed to start call:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to connect to VoiceX');
    } finally {
      setIsRequestingToken(false);
    }
  };

  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      {/* Status indicator */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'h-2.5 w-2.5 rounded-full transition-all duration-300',
              isInCall && status === 'listening' && 'bg-success animate-pulse shadow-lg shadow-success/50',
              isInCall && status === 'speaking' && 'bg-primary animate-pulse shadow-lg shadow-primary/50',
              isInCall && status === 'thinking' && 'bg-accent animate-pulse shadow-lg shadow-accent/50',
              isInCall && status === 'connected' && 'bg-success',
              isConnecting && 'bg-primary animate-pulse',
              isIdle && 'bg-muted-foreground/50'
            )}
          />
          <span className="text-sm font-medium text-foreground">
            {getStatusText()}
          </span>
        </div>

        {/* Latency display */}
        {isInCall && latency > 0 && (
          <div className="flex items-center gap-1.5 text-muted-foreground/60">
            <Signal className="h-3 w-3" />
            <span className="text-xs font-mono">{latency}ms</span>
          </div>
        )}
      </div>

      {/* Mic waveform when in call and not muted */}
      {isInCall && !isMuted && (
        <div className="h-10 w-full max-w-[200px] scale-in">
          <MicWaveform level={audioLevel} />
        </div>
      )}

      {/* Main controls */}
      <div className="flex items-center gap-4">
        {/* Settings button */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'h-12 w-12 rounded-full text-muted-foreground',
            'hover:text-foreground hover:bg-muted/50',
            'transition-all duration-200'
          )}
          onClick={() => setShowSettings(true)}
          disabled={isInCall}
        >
          <Settings className="h-5 w-5" />
        </Button>

        {/* Main call button */}
        {isIdle ? (
          <Button
            size="lg"
            className={cn(
              'h-20 w-20 rounded-full btn-premium',
              'bg-gradient-to-br from-success via-success to-emerald-600',
              'text-success-foreground',
              'shadow-xl shadow-success/30',
              'transition-all duration-300',
              'hover:scale-105 hover:shadow-2xl hover:shadow-success/40',
              'active:scale-95'
            )}
            onClick={handleStartCall}
            disabled={isConnecting}
          >
            <Phone className="h-8 w-8" />
          </Button>
        ) : (
          <Button
            size="lg"
            className={cn(
              'h-20 w-20 rounded-full btn-premium',
              'bg-gradient-to-br from-destructive via-destructive to-red-600',
              'text-destructive-foreground',
              'shadow-xl shadow-destructive/30',
              'transition-all duration-300',
              'hover:scale-105 hover:shadow-2xl hover:shadow-destructive/40',
              'active:scale-95'
            )}
            onClick={endCall}
            disabled={isBusy}
          >
            <PhoneOff className="h-8 w-8" />
          </Button>
        )}

        {/* Mute button */}
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'h-12 w-12 rounded-full transition-all duration-300',
            isMuted
              ? 'bg-destructive/20 text-destructive hover:bg-destructive/30 shadow-lg shadow-destructive/20'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
          )}
          onClick={toggleMute}
          disabled={!isInCall || isBusy}
        >
          {isMuted ? (
            <MicOff className="h-5 w-5" />
          ) : (
            <Mic className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Connecting animation */}
      {isConnecting && (
        <div className="flex items-center gap-2 fade-in-up">
          <div className="flex gap-1">
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
          </div>
        </div>
      )}

      <SettingsDialog open={showSettings} onOpenChange={setShowSettings} />
    </div>
  );
}