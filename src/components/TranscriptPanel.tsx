import React, { useEffect, useRef } from 'react';
import { useCallContext } from '@/contexts/CallContext';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User, MessageSquare } from 'lucide-react';
import { VoiceXLogo } from './VoiceXLogo';

interface TranscriptPanelProps {
  className?: string;
}

export function TranscriptPanel({ className }: TranscriptPanelProps) {
  const { transcript, status } = useCallContext();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [transcript]);

  const isThinking = status === 'thinking';
  const isListening = status === 'listening';

  return (
    <div className={cn('flex flex-col rounded-xl glass-subtle', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-medium text-foreground">Transcript</h3>
        </div>
        <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-0.5 rounded-full">
          {transcript.length} messages
        </span>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="flex flex-col gap-4">
          {transcript.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center fade-in-up">
              <div className="h-14 w-14 rounded-full bg-muted/30 flex items-center justify-center mb-4">
                <MessageSquare className="h-7 w-7 text-muted-foreground/40" />
              </div>
              <p className="text-sm text-muted-foreground">
                Conversation will appear here
              </p>
            </div>
          )}

          {transcript.map((message, index) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3 fade-in-up',
                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              )}
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              {/* Avatar */}
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  message.role === 'user'
                    ? 'bg-primary/20'
                    : 'bg-gradient-to-br from-primary/30 to-accent/20'
                )}
              >
                {message.role === 'user' ? (
                  <User className="h-4 w-4 text-primary" />
                ) : (
                  <VoiceXLogo size="sm" showText={false} />
                )}
              </div>

              {/* Message bubble */}
              <div
                className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm',
                  message.role === 'user'
                    ? 'bg-gradient-to-br from-primary to-primary/90 text-primary-foreground rounded-br-md'
                    : 'bg-muted/50 text-foreground rounded-bl-md border border-border/30'
                )}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                <span
                  className={cn(
                    'mt-1.5 block text-[10px]',
                    message.role === 'user'
                      ? 'text-primary-foreground/60'
                      : 'text-muted-foreground/60'
                  )}
                >
                  {message.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isThinking && (
            <div className="flex gap-3 scale-in">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/30 to-primary/20">
                <VoiceXLogo size="sm" showText={false} />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl bg-muted/50 px-4 py-3 rounded-bl-md border border-border/30">
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-accent" />
              </div>
            </div>
          )}

          {/* Listening indicator */}
          {isListening && transcript.length > 0 && (
            <div className="flex justify-center scale-in">
              <div className="flex items-center gap-2 rounded-full bg-success/10 border border-success/20 px-4 py-2">
                <div className="h-2 w-2 animate-pulse rounded-full bg-success shadow-lg shadow-success/50" />
                <span className="text-xs font-medium text-success">Listening...</span>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}