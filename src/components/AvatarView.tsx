import React, { useEffect, useRef } from 'react';
import { useCallContext } from '@/contexts/CallContext';
import { cn } from '@/lib/utils';
import { AudioWaveform } from './AudioWaveform';
import { VoiceXLogo } from './VoiceXLogo';
import { Mic } from 'lucide-react';

interface AvatarViewProps {
  className?: string;
}

export function AvatarView({ className }: AvatarViewProps) {
  const { videoTrack, status, audioLevel } = useCallContext();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoTrack && videoRef.current) {
      videoTrack.attach(videoRef.current);
      return () => {
        videoTrack.detach(videoRef.current!);
      };
    }
  }, [videoTrack]);

  const isSpeaking = status === 'speaking';
  const isThinking = status === 'thinking';
  const isListening = status === 'listening';
  const isActive = status !== 'idle' && status !== 'disconnected';
  const isConnecting = status === 'connecting';

  return (
    <div
      className={cn(
        'relative flex items-center justify-center overflow-hidden rounded-2xl',
        'bg-gradient-to-br from-card via-background to-card',
        'transition-all duration-700 ease-out',
        className
      )}
    >
      {/* Ambient background glow */}
      <div className="absolute inset-0">
        <div className={cn(
          'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
          'w-[80%] h-[80%] rounded-full blur-3xl opacity-20',
          'transition-all duration-1000',
          isSpeaking && 'bg-primary opacity-30',
          isThinking && 'bg-accent opacity-25',
          isListening && 'bg-success opacity-20',
          (!isActive || isConnecting) && 'bg-muted opacity-10'
        )} />
      </div>

      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-500 z-10',
          videoTrack ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Fallback: Premium animated orb when no video */}
      {!videoTrack && isActive && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Outer ring animations for speaking */}
          {isSpeaking && (
            <>
              <div className="absolute h-72 w-72 md:h-80 md:w-80 lg:h-96 lg:w-96 rounded-full border border-primary/20 ring-pulse" />
              <div className="absolute h-72 w-72 md:h-80 md:w-80 lg:h-96 lg:w-96 rounded-full border border-primary/10 ring-pulse [animation-delay:0.5s]" />
            </>
          )}
          
          {/* Main orb container */}
          <div
            className={cn(
              'relative flex items-center justify-center float',
              'h-48 w-48 md:h-56 md:w-56 lg:h-72 lg:w-72',
              'rounded-full',
              'transition-all duration-500',
              isSpeaking && 'glow-primary scale-105',
              isThinking && 'thinking-pulse glow-soft',
              isListening && 'glow-success'
            )}
          >
            {/* Outer orb layer */}
            <div
              className={cn(
                'absolute inset-0 rounded-full gradient-orb',
                'backdrop-blur-sm'
              )}
            />

            {/* Middle orb layer */}
            <div
              className={cn(
                'absolute',
                'h-36 w-36 md:h-44 md:w-44 lg:h-56 lg:w-56',
                'rounded-full gradient-orb-inner',
                'transition-all duration-500'
              )}
            />

            {/* Core orb */}
            <div
              className={cn(
                'absolute flex items-center justify-center',
                'h-24 w-24 md:h-28 md:w-28 lg:h-36 lg:w-36',
                'rounded-full',
                'bg-gradient-to-br from-primary/50 via-primary/40 to-accent/30',
                'shadow-2xl shadow-primary/20',
                'transition-all duration-500'
              )}
            >
              {/* VoiceX Logo in center */}
              <VoiceXLogo size="lg" showText={false} />
            </div>
          </div>

          {/* Waveform visualization when speaking */}
          {isSpeaking && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 scale-in">
              <AudioWaveform level={audioLevel} bars={9} />
            </div>
          )}
        </div>
      )}

      {/* Idle state - Premium placeholder */}
      {!isActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 slide-in-up">
          {/* Idle orb */}
          <div className="relative">
            <div className="h-40 w-40 md:h-52 md:w-52 rounded-full gradient-orb flex items-center justify-center float">
              <div className="h-28 w-28 md:h-36 md:w-36 rounded-full gradient-orb-inner flex items-center justify-center">
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center">
                  <Mic className="h-8 w-8 md:h-10 md:w-10 text-primary/60" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Idle text */}
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-semibold text-foreground mb-1">
              Ready to Assist
            </h2>
            <p className="text-sm text-muted-foreground">
              Click the call button to start
            </p>
          </div>
        </div>
      )}

      {/* Connecting state */}
      {isConnecting && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6">
          <div className="relative">
            <div className="h-40 w-40 md:h-52 md:w-52 rounded-full gradient-orb flex items-center justify-center thinking-pulse">
              <div className="h-28 w-28 md:h-36 md:w-36 rounded-full gradient-orb-inner flex items-center justify-center">
                <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-gradient-to-br from-primary/40 to-accent/30 flex items-center justify-center">
                  <VoiceXLogo size="md" showText={false} />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Connecting...</span>
          </div>
        </div>
      )}

      {/* Status indicator overlay */}
      {isThinking && !isConnecting && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 scale-in">
          <div className="flex items-center gap-2 rounded-full glass px-4 py-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-accent" />
            </div>
            <span className="text-sm text-muted-foreground">Thinking...</span>
          </div>
        </div>
      )}

      {/* Listening indicator */}
      {isListening && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 scale-in">
          <div className="flex items-center gap-2 rounded-full bg-success/10 border border-success/20 px-4 py-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
            <span className="text-sm text-success">Listening...</span>
          </div>
        </div>
      )}
    </div>
  );
}