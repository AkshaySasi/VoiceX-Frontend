import React from 'react';
import { cn } from '@/lib/utils';

interface VoiceXLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function VoiceXLogo({ className, size = 'md', showText = true }: VoiceXLogoProps) {
  const sizeClasses = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Logo Icon */}
      <div
        className={cn(
          'relative flex items-center justify-center rounded-xl gradient-brand',
          sizeClasses[size]
        )}
      >
        {/* Waveform icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-[60%] w-[60%] text-primary-foreground"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M12 3v18" />
          <path d="M8 7v10" />
          <path d="M16 7v10" />
          <path d="M4 10v4" />
          <path d="M20 10v4" />
        </svg>
        
        {/* Subtle inner glow */}
        <div className="absolute inset-0 rounded-xl bg-foreground/10" />
      </div>

      {/* Text */}
      {showText && (
        <span className={cn('font-bold tracking-tight', textSizeClasses[size])}>
          <span className="text-foreground">Voice</span>
          <span className="gradient-text">X</span>
        </span>
      )}
    </div>
  );
}