import {
  Toast,
  ToastProvider,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastTitle,
  ToastViewport
} from "./toast";
import { useToast } from "./use-toast";
import React from "react";

function Toaster() {
  const { toasts, removeToast } = useToast();

  return (
    <ToastProvider>
      {toasts.map((t) => (
        <Toast key={t.id} {...t}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              {t.title && <ToastTitle>{t.title}</ToastTitle>}
              {t.description && <ToastDescription>{t.description}</ToastDescription>}
            </div>

            {/* Render action only if there is action text */}
            {t.actionText ? (
              <ToastAction asChild>
                <button
                  className="px-3 py-1 rounded bg-primary text-white text-sm"
                  onClick={() => {
                    if (typeof t.onAction === "function") t.onAction();
                    removeToast(t.id);
                  }}
                >
                  {t.actionText}
                </button>
              </ToastAction>
            ) : null}

            <ToastClose asChild>
              <button
                aria-label="Close"
                className="ml-2 text-muted-foreground"
                onClick={() => removeToast(t.id)}
              >
                ✕
              </button>
            </ToastClose>
          </div>
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}

export default Toaster;
export { Toaster };