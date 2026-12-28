"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { EcoCycleMark } from "@/components/shared/ecocycle-logo";

const STORAGE_KEY = "ecocycle_intro_seen";
const emptySubscribe = () => () => undefined;

let cachedDecision: boolean | null = null;

function getIntroSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedDecision === null) {
    try {
      const seen = window.sessionStorage.getItem(STORAGE_KEY) === "1";
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      cachedDecision = !seen && !reduced;
    } catch {
      cachedDecision = false;
    }
  }
  return cachedDecision;
}

export function IntroPreloader() {
  const shouldPlay = useSyncExternalStore(
    emptySubscribe,
    getIntroSnapshot,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!shouldPlay) return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore restricted storage contexts.
    }
    const timer = window.setTimeout(() => {
      cachedDecision = false;
      setDismissed(true);
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [shouldPlay]);

  const visible = shouldPlay && !dismissed;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="ecocycle-preloader"
          aria-hidden="true"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            opacity: 0.96,
            transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#082218] text-white"
        >
          <motion.div
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="flex flex-col items-center gap-5"
          >
            <motion.div
              animate={{ rotate: [0, 8, -4, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 1.15, ease: "easeInOut" }}
              className="rounded-2xl shadow-[0_0_48px_rgba(34,197,94,0.35)]"
            >
              <EcoCycleMark className="h-18 w-18" />
            </motion.div>
            <div className="text-center">
              <p className="text-3xl font-extrabold tracking-tight text-white">
                Eco
                <span className="font-serif-display font-normal italic text-[#4ade80]">
                  Cycle
                </span>
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.22em] text-[#9cb2a6]">
                Smart Waste &amp; Recycling
              </p>
            </div>
            <div className="h-1 w-44 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#22c55e] via-[#2dd4bf] to-[#f59e0b]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
