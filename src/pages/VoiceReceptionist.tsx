import React, { useEffect, useState } from 'react';
import { CallProvider, useCallContext } from '@/contexts/CallContext';
import { AvatarView } from '@/components/AvatarView';
import { CallControls } from '@/components/CallControls';
import { TranscriptPanel } from '@/components/TranscriptPanel';
import { ToolActivityPanel } from '@/components/ToolActivityPanel';
import { SummaryModal } from '@/components/SummaryModal';
import { VoiceXLogo } from '@/components/VoiceXLogo';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Sparkles, Zap } from 'lucide-react';

function VoiceReceptionistContent() {
  const { status, summary, error, clearError } = useCallContext();
  const [showSummary, setShowSummary] = useState(false);
  const [activeTab, setActiveTab] = useState<'transcript' | 'tools'>('transcript');

  // Show summary modal when call ends with a summary
  useEffect(() => {
    if (summary && status === 'disconnected') {
      setShowSummary(true);
    }
  }, [summary, status]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error.message);
      clearError();
    }
  }, [error, clearError]);

  const isInCall = status !== 'idle' && status !== 'disconnected';

  return (
    <div className="flex min-h-screen flex-col bg-background noise">
      {/* Premium Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-border/30 px-4 py-3 md:px-6 glass-subtle">
        <VoiceXLogo size="md" />

        {/* Center Badge */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center gap-2 text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-medium">AI-Powered Voice Assistant</span>
        </div>

        {/* Status Badge */}
        {isInCall ? (
          <div className="flex items-center gap-2 rounded-full bg-success/10 border border-success/20 px-3 py-1.5 scale-in">
            <div className="h-2 w-2 animate-pulse rounded-full bg-success" />
            <span className="text-xs font-medium text-success">Live Call</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full bg-muted/50 border border-border/30 px-3 py-1.5">
            <Zap className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">Ready</span>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        {/* Left: Avatar View (70% on desktop) */}
        <div className="flex flex-col lg:w-[70%] relative">
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          
          <AvatarView className="flex-1 min-h-[45vh] lg:min-h-0 m-3 lg:m-4" />
          
          {/* Mobile tab switcher */}
          <div className="flex lg:hidden border-t border-border/30 glass-subtle">
            <button
              onClick={() => setActiveTab('transcript')}
              className={cn(
                'flex-1 py-3.5 text-sm font-medium transition-all duration-200',
                activeTab === 'transcript'
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Transcript
            </button>
            <button
              onClick={() => setActiveTab('tools')}
              className={cn(
                'flex-1 py-3.5 text-sm font-medium transition-all duration-200',
                activeTab === 'tools'
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              Tools
            </button>
          </div>
        </div>

        {/* Right: Control Panel (30% on desktop) */}
        <div className="flex flex-col border-l border-border/30 lg:w-[30%] bg-card/30">
          {/* Call Controls */}
          <div className="border-b border-border/30 p-4 lg:p-6 glass-subtle">
            <CallControls />
          </div>

          {/* Desktop: Stacked panels */}
          <div className="hidden lg:flex lg:flex-1 lg:flex-col overflow-hidden">
            <TranscriptPanel className="flex-1 m-3 min-h-0" />
            <ToolActivityPanel className="flex-1 m-3 mt-0 min-h-0" />
          </div>

          {/* Mobile: Tab content */}
          <div className="flex-1 lg:hidden overflow-hidden">
            {activeTab === 'transcript' ? (
              <TranscriptPanel className="h-full" />
            ) : (
              <ToolActivityPanel className="h-full" />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="hidden lg:flex items-center justify-center border-t border-border/30 py-2 glass-subtle">
        <p className="text-xs text-muted-foreground/60">
          Powered by <span className="font-medium gradient-text">VoiceX</span> • Enterprise AI Voice Technology
        </p>
      </footer>

      {/* Summary Modal */}
      <SummaryModal open={showSummary} onOpenChange={setShowSummary} />

      {/* Toast notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          className: 'glass border-border/50',
        }}
      />
    </div>
  );
}

export default function VoiceReceptionist() {
  return (
    <CallProvider>
      <VoiceReceptionistContent />
    </CallProvider>
  );
}