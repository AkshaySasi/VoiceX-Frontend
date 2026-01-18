import React from 'react';
import { cn } from '@/lib/utils';

interface AudioWaveformProps {
  level: number;
  bars?: number;
  className?: string;
}

export function AudioWaveform({ level, bars = 5, className }: AudioWaveformProps) {
  // Generate random-ish heights based on level
  const getBarHeight = (index: number) => {
    const centerIndex = Math.floor(bars / 2);
    const distanceFromCenter = Math.abs(index - centerIndex);
    const baseHeight = Math.max(0.2, 1 - distanceFromCenter * 0.15);
    const heightVariation = 0.3 + level * 0.7 * baseHeight;
    return heightVariation;
  };

  return (
    <div className={cn('flex items-center justify-center gap-1', className)}>
      {Array.from({ length: bars }).map((_, index) => (
        <div
          key={index}
          className={cn(
            'w-1.5 rounded-full bg-gradient-to-t from-primary to-accent',
            'transition-all duration-150',
            level > 0 && 'waveform-bar shadow-sm shadow-primary/30'
          )}
          style={{
            height: `${Math.max(8, getBarHeight(index) * 32)}px`,
            animationDelay: `${index * 0.08}s`,
            opacity: 0.6 + level * 0.4,
          }}
        />
      ))}
    </div>
  );
}

interface MicWaveformProps {
  level: number;
  className?: string;
}

export function MicWaveform({ level, className }: MicWaveformProps) {
  const bars = 12;

  return (
    <div className={cn('flex items-center justify-center gap-0.5 h-full', className)}>
      {Array.from({ length: bars }).map((_, index) => {
        const centerIndex = bars / 2;
        const distanceFromCenter = Math.abs(index - centerIndex);
        const normalizedDistance = distanceFromCenter / centerIndex;
        const baseHeight = 1 - normalizedDistance * 0.6;
        const height = Math.max(0.15, level * baseHeight);

        return (
          <div
            key={index}
            className={cn(
              'w-1 rounded-full transition-all duration-100',
              level > 0.1 
                ? 'bg-gradient-to-t from-success/80 to-success shadow-sm shadow-success/20' 
                : 'bg-muted-foreground/30'
            )}
            style={{
              height: `${Math.max(4, height * 100)}%`,
              transform: level > 0.1 ? `scaleY(${0.7 + Math.random() * 0.3})` : 'scaleY(1)',
            }}
          />
        );
      })}
    </div>
  );
}