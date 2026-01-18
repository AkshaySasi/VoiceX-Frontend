import React from 'react';
import { useCallContext } from '@/contexts/CallContext';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Calendar,
  Search,
  Database,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Wrench,
  Zap,
} from 'lucide-react';

interface ToolActivityPanelProps {
  className?: string;
}

// Map tool names to icons
const toolIcons: Record<string, React.ReactNode> = {
  book_appointment: <Calendar className="h-4 w-4" />,
  search: <Search className="h-4 w-4" />,
  lookup_info: <Database className="h-4 w-4" />,
  send_email: <Mail className="h-4 w-4" />,
  make_call: <Phone className="h-4 w-4" />,
  get_location: <MapPin className="h-4 w-4" />,
  check_availability: <Clock className="h-4 w-4" />,
};

function getToolIcon(toolName: string) {
  return toolIcons[toolName] || <Wrench className="h-4 w-4" />;
}

function formatToolName(name: string): string {
  return name
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatArguments(args: Record<string, unknown>): string {
  const entries = Object.entries(args);
  if (entries.length === 0) return 'No arguments';
  
  return entries
    .map(([key, value]) => {
      const formattedKey = key.replace(/_/g, ' ');
      const formattedValue = typeof value === 'object' 
        ? JSON.stringify(value) 
        : String(value);
      return `${formattedKey}: ${formattedValue}`;
    })
    .join('\n');
}

export function ToolActivityPanel({ className }: ToolActivityPanelProps) {
  const { toolCalls } = useCallContext();

  return (
    <div className={cn('flex flex-col rounded-xl glass-subtle', className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-medium text-foreground">Tool Activity</h3>
        </div>
        <span className="text-xs text-muted-foreground bg-muted/30 px-2 py-0.5 rounded-full">
          {toolCalls.length} calls
        </span>
      </div>

      {/* Tool calls */}
      <ScrollArea className="flex-1 p-4">
        <div className="flex flex-col gap-3">
          {toolCalls.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center fade-in-up">
              <div className="h-14 w-14 rounded-full bg-muted/30 flex items-center justify-center mb-4">
                <Zap className="h-7 w-7 text-muted-foreground/40" />
              </div>
              <p className="text-sm text-muted-foreground">
                Tool calls will appear here
              </p>
            </div>
          )}

          {toolCalls.map((toolCall, index) => (
            <div
              key={toolCall.id}
              className={cn(
                'rounded-xl border border-border/30 bg-card/50 p-3',
                'slide-in-right backdrop-blur-sm'
              )}
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg',
                      toolCall.status === 'running' && 'bg-primary/20 text-primary',
                      toolCall.status === 'completed' && 'bg-success/20 text-success',
                      toolCall.status === 'error' && 'bg-destructive/20 text-destructive'
                    )}
                  >
                    {getToolIcon(toolCall.name)}
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {formatToolName(toolCall.name)}
                  </span>
                </div>

                {/* Status indicator */}
                <div className="flex items-center gap-1.5">
                  {toolCall.status === 'running' && (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                      <span className="text-xs font-medium text-primary">Running</span>
                    </>
                  )}
                  {toolCall.status === 'completed' && (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      <span className="text-xs font-medium text-success">Done</span>
                    </>
                  )}
                  {toolCall.status === 'error' && (
                    <>
                      <AlertCircle className="h-3.5 w-3.5 text-destructive" />
                      <span className="text-xs font-medium text-destructive">Error</span>
                    </>
                  )}
                </div>
              </div>

              {/* Arguments */}
              <div className="rounded-lg bg-background/50 p-2.5 border border-border/20">
                <pre className="text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed">
                  {formatArguments(toolCall.arguments)}
                </pre>
              </div>

              {/* Timestamp */}
              <div className="mt-2 text-right">
                <span className="text-[10px] text-muted-foreground/50 font-mono">
                  {toolCall.timestamp.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}