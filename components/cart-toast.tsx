"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { IconCheck, IconX } from "@tabler/icons-react";
import { useCartStore } from "@/store/cartStore";

export function CartToast() {
  const notification = useCartStore((state) => state.notification);
  const clearNotification = useCartStore((state) => state.clearNotification);

  useEffect(() => {
    if (!notification) return;

    const timeout = window.setTimeout(clearNotification, 3000);
    return () => window.clearTimeout(timeout);
  }, [notification, clearNotification]);

  return (
    <div
      aria-live="polite"
      className="fixed right-6 bottom-6 z-[6000] max-w-[calc(100vw-3rem)]"
    >
      <AnimatePresence>
        {notification && (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex items-start gap-3 bg-[#111] border border-white/10 rounded-sm px-4 py-3 shadow-2xl w-[320px] max-w-full"
          >
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#FF3B30] flex items-center justify-center">
              <IconCheck size={17} className="text-white" stroke={2.5} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-white text-sm tracking-wide truncate">
                {notification.message}
              </p>
              <p className="text-white/30 text-[9px] tracking-[2px] uppercase mt-1">
                Agregado al carrito
              </p>
              <Link
                href="/cart"
                onClick={clearNotification}
                className="inline-block mt-2 text-[#FF3B30] text-[10px] tracking-[2px] uppercase hover:underline"
              >
                Ver carrito →
              </Link>
            </div>

            <button
              type="button"
              onClick={clearNotification}
              aria-label="Cerrar notificación"
              className="shrink-0 text-white/30 hover:text-white transition-colors"
            >
              <IconX size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}