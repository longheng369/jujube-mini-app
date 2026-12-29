import type { Metadata } from "next";
import OfflineShell from "./offline-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function OfflinePage() {
  return <OfflineShell />;
}
