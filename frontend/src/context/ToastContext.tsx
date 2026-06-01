import { createContext, useMemo, useState } from 'react';

import type { ReactNode } from 'react';

import type { ToastItem } from '@/types';

interface ToastContextValue {
  toasts: ToastItem[];
  toast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const value = useMemo<ToastContextValue>(() => {
    const dismissToast = (id: string) => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    };

    const toast = (payload: Omit<ToastItem, 'id'>) => {
      const id = createId();
      setToasts((current) => [...current, { id, tone: 'info', ...payload }]);
      window.setTimeout(() => dismissToast(id), 4200);
    };

    return { toasts, toast, dismissToast };
  }, [toasts]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}