"use client";

import { useEffect } from "react";

export default function PwaWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !navigator.serviceWorker) return;
    void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch((error) => {
      console.warn("Offline setup failed.", error);
    });
  }, []);

  return null;
}
