"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import SwipeToast from "./swipe-toast";

type ToastMessage = {
  title: string;
  description?: string;
  variant: "success" | "error";
};

const ToastContext = createContext<((message: ToastMessage) => void) | null>(null);

export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error("useToast requires a ToastProvider.");
  return notify;
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(ToastMessage & { id: number }) | null>(null);
  const nextId = useRef(0);
  const notify = useCallback((message: ToastMessage) => {
    setToast({ ...message, id: ++nextId.current });
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      {toast && (
        <SwipeToast
          key={toast.id}
          title={toast.title}
          description={toast.description}
          icon={<HugeiconsIcon icon={toast.variant === "error" ? AlertCircleIcon : Tick02Icon} size={20} />}
          background="var(--color-surface)"
          color="var(--color-ink)"
          fuseColor={toast.variant === "error" ? "#fda4a4" : "#86d9ad"}
          duration={5000}
          closeButton
          onClose={() => setToast((current) => current?.id === toast.id ? null : current)}
        />
      )}
    </ToastContext.Provider>
  );
}
