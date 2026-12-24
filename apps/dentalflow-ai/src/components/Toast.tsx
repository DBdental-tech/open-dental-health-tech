import { Check } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

const ToastContext = createContext<(message: string) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string } | null>(null);
  const show = useCallback((message: string) => setToast({ message }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-24 z-30 flex justify-center md:bottom-8"
      >
        {toast && (
          <p className="flex items-center gap-2 rounded-xl bg-pine px-4 py-3 text-sm font-medium text-white shadow-lg">
            <Check size={18} aria-hidden className="shrink-0" />
            {toast.message}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
