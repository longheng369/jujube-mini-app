"use client";

import { useSyncExternalStore } from "react";
import { AppBar } from "../app-bar";
import Home from "../page";
import { OfflineShellContext } from "../pwa-link";
import StaffPage from "../staff/page";
import { StaffScreen } from "../staff/[id]/staff-screen";

const subscribe = () => () => {};
const getPath = () => window.location.pathname.replace(/\/$/, "") || "/";
const getServerPath = () => null;

export default function OfflineShell() {
  const pathname = useSyncExternalStore(subscribe, getPath, getServerPath);
  if (pathname === null) return <p role="status" lang="km" className="px-4 py-5 font-khmer">កំពុងផ្ទុក…</p>;

  const staffRoute = /^\/staff\/([^/]+)(\/expense)?$/.exec(pathname);
  return (
    <OfflineShellContext.Provider value>
      <AppBar pathname={pathname} />
      {staffRoute ? (
        <StaffScreen id={staffRoute[1]} expense={Boolean(staffRoute[2])} />
      ) : pathname === "/staff" ? (
        <StaffPage />
      ) : (
        <Home />
      )}
    </OfflineShellContext.Provider>
  );
}
