"use client";

import Link from "next/link";
import { createContext, useContext, type ComponentProps } from "react";

export const OfflineShellContext = createContext(false);

type Props = Pick<ComponentProps<typeof Link>, "children" | "className" | "aria-current" | "replace"> & {
  href: string;
  onNavigate?: () => void;
};

export default function PwaLink({ href, replace, onNavigate, ...props }: Props) {
  const offlineShell = useContext(OfflineShellContext);
  if (offlineShell) {
    return (
      // This document has the offline route tree, so use document navigation for app URLs.
      <a
        href={href}
        {...props}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          onNavigate?.();
          if (replace) {
            event.preventDefault();
            window.location.replace(href);
          }
        }}
      />
    );
  }

  return (
    <Link
      href={href}
      replace={replace}
      {...props}
      onNavigate={(event) => {
        onNavigate?.();
        if (!navigator.onLine && navigator.serviceWorker?.controller) {
          event.preventDefault();
          if (replace) window.location.replace(href);
          else window.location.assign(href);
        }
      }}
    />
  );
}
