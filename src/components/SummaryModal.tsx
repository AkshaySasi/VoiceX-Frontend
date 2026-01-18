import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCallContext } from '@/contexts/CallContext';
import { cn } from '@/lib/utils';
import {
  Calendar,
  Clock,
  FileText,
  Heart,
  CheckCircle,
  Sparkles,
} from 'lucide-react';
import { VoiceXLogo } from './VoiceXLogo';

interface SummaryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SummaryModal({ open, onOpenChange }: SummaryModalProps) {
  const { summary } = useCallContext();

  if (!summary) return null;

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border/30 max-w-2xl max-h-[90vh] p-0 overflow-hidden">
        {/* Header with gradient */}
        <div className="relative px-6 pt-6 pb-5 border-b border-border/30 bg-gradient-to-br from-primary/10 via-card to-accent/5">
          {/* Success indicator */}
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-2 rounded-full bg-success/10 border border-success/20 px-3 py-1.5">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-xs font-medium text-success">Completed</span>
            </div>
          </div>

          <DialogHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <VoiceXLogo size="md" />
            </div>
            <DialogTitle className="text-xl font-semibold text-foreground">
              Call Summary
            </DialogTitle>
          </DialogHeader>

          {/* Meta info */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/30 rounded-full px-3 py-1.5">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{formatDuration(summary.duration)}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground bg-muted/30 rounded-full px-3 py-1.5">
              <Calendar className="h-4 w-4 text-accent" />
              <span className="text-sm">
                {summary.timestamp.toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="flex-1 px-6 py-5 max-h-[55vh]">
          <div className="space-y-6">
            {/* Summary */}
            <section className="slide-in-up">
              <div className="flex items-center gap-2 mb-3">
                <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <h4 className="text-sm font-semibold text-foreground">Summary</h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed pl-9">
                {summary.summary}
              </p>
            </section>

            {/* Appointments */}
            {summary.appointments.length > 0 && (
              <section className="slide-in-up" style={{ animationDelay: '0.1s' }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-7 w-7 rounded-lg bg-success/20 flex items-center justify-center">
                    <Calendar className="h-4 w-4 text-success" />
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Booked Appointments
                  </h4>
                </div>
                <div className="space-y-2 pl-9">
                  {summary.appointments.map((apt, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-xl bg-success/5 border border-success/20 p-4"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-success/20">
                        <Calendar className="h-5 w-5 text-success" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {apt.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {apt.date} at {apt.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Preferences */}
            {summary.preferences.length > 0 && (
              <section className="slide-in-up" style={{ animationDelay: '0.2s' }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-7 w-7 rounded-lg bg-accent/20 flex items-center justify-center">
                    <Heart className="h-4 w-4 text-accent" />
                  </div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Preferences Noted
                  </h4>
                </div>
                <div className="flex flex-wrap gap-2 pl-9">
                  {summary.preferences.map((pref, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-accent/10 border border-accent/20 px-3 py-1.5 text-xs font-medium text-accent"
                    >
                      {pref}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border/30 bg-card/50">
          <Button
            onClick={() => onOpenChange(false)}
            className={cn(
              'w-full btn-premium',
              'bg-gradient-to-r from-primary to-accent',
              'text-primary-foreground font-medium',
              'hover:opacity-90 transition-opacity'
            )}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Close Summary
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}