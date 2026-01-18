import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VoiceXLogo } from './VoiceXLogo';
import { Server, Key, ExternalLink } from 'lucide-react';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [serverUrl, setServerUrl] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    if (open) {
      setServerUrl(localStorage.getItem('livekit_server_url') || '');
      setToken(localStorage.getItem('livekit_token') || '');
    }
  }, [open]);

  const handleSave = () => {
    localStorage.setItem('livekit_server_url', serverUrl);
    localStorage.setItem('livekit_token', token);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border/30 max-w-md">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <VoiceXLogo size="sm" showText={false} />
            <DialogTitle className="text-lg font-semibold text-foreground">
              VoiceX Configuration
            </DialogTitle>
          </div>
          <DialogDescription className="text-muted-foreground text-sm">
            Connect your LiveKit server to enable voice communication.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-5 py-4">
          <div className="grid gap-2.5">
            <Label htmlFor="serverUrl" className="text-foreground flex items-center gap-2">
              <Server className="h-4 w-4 text-primary" />
              Server URL
            </Label>
            <Input
              id="serverUrl"
              placeholder="wss://your-app.livekit.cloud"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
              className="bg-muted/30 border-border/50 focus:border-primary/50 transition-colors"
            />
          </div>

          <div className="grid gap-2.5">
            <Label htmlFor="token" className="text-foreground flex items-center gap-2">
              <Key className="h-4 w-4 text-accent" />
              Access Token
            </Label>
            <Input
              id="token"
              type="password"
              placeholder="Your LiveKit access token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="bg-muted/30 border-border/50 focus:border-primary/50 transition-colors"
            />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              Get your token from your LiveKit agent backend
              <ExternalLink className="h-3 w-3" />
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!serverUrl || !token}
            className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 btn-premium"
          >
            Save Configuration
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}