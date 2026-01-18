import React, { createContext, useContext, ReactNode } from 'react';
import { useCall, UseCallReturn } from '@/hooks/useCall';

const CallContext = createContext<UseCallReturn | null>(null);

export function CallProvider({ children }: { children: ReactNode }) {
  const call = useCall();

  return (
    <CallContext.Provider value={call}>
      {children}
    </CallContext.Provider>
  );
}

export function useCallContext(): UseCallReturn {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCallContext must be used within a CallProvider');
  }
  return context;
}
