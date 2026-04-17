'use client';

import { ReactNode, useEffect } from 'react';
import { ToastProvider } from '@/components/ui/toast';
import { seedDemoData } from '@/lib/mockApi/storage';

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    seedDemoData();
  }, []);

  return <ToastProvider>{children}</ToastProvider>;
}
