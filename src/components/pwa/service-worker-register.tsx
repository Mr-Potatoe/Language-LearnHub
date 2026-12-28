"use client";

import { useEffect } from "react";

/** Registers the service worker in production. In development it is removed, so edits always show. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
        console.error("[PWA] Service worker registration failed", error);
      });
    } else {
      navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => r.unregister()));
    }
  }, []);

  return null;
}
