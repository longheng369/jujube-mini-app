"use client";

import Link from "./pwa-link";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import { useRef, useState } from "react";

const navigation = [
  { href: "/", label: "ផ្ទាំងគ្រប់គ្រង" },
  { href: "/staff", label: "បញ្ជីឈ្មោះកម្មករ" },
];

const iconButton =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2";

export default function RoutedAppBar() {
  const segment = useSelectedLayoutSegment();
  const pathname = usePathname();
  if (segment === "offline") return null;
  return <AppBar pathname={pathname} />;
}

export function AppBar({ pathname }: { pathname: string }) {
  const sidebar = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function openSidebar() {
    if (sidebar.current) {
      sidebar.current.showModal();
      setIsOpen(true);
    }
  }

  function closeSidebar() {
    sidebar.current?.close();
  }

  return (
    <>
      <header className="sticky top-0 z-10 flex h-12 shrink-0 items-center justify-between bg-brand px-2 font-sans text-white sm:px-4">
        <button
          type="button"
          className={`${iconButton} hover:bg-white/15`}
          lang="km"
          aria-label="បើកម៉ឺនុយ"
          aria-haspopup="dialog"
          aria-controls="app-navigation"
          aria-expanded={isOpen}
          onClick={openSidebar}
        >
          <span aria-hidden="true" className="flex w-5 flex-col gap-1">
            <span className="h-0.5 rounded-full bg-current" />
            <span className="h-0.5 rounded-full bg-current" />
            <span className="h-0.5 rounded-full bg-current" />
          </span>
        </button>
        <span className="pr-2 text-sm font-bold sm:text-base">Jujube Mini App</span>
      </header>

      <dialog
        ref={sidebar}
        id="app-navigation"
        lang="km"
        aria-labelledby="app-navigation-title"
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-80 max-w-[85vw] overflow-y-auto border-r border-foreground/10 bg-background font-khmer text-foreground shadow-2xl backdrop:bg-black/45"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSidebar();
        }}
      >
        <div className="min-h-full">
          <div className="flex h-16 items-center justify-between border-b border-foreground/10 pr-3 pl-5">
            <h2 id="app-navigation-title" className="font-semibold">
              ម៉ឺនុយ
            </h2>
            <button
              type="button"
              className={iconButton}
              aria-label="បិទម៉ឺនុយ"
              onClick={closeSidebar}
            >
              <span aria-hidden="true" className="text-2xl leading-none">×</span>
            </button>
          </div>
          <nav aria-label="ម៉ឺនុយមេ" className="grid gap-1 p-3">
            {navigation.map(({ href, label }) => {
              const current = pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={current}
                  onNavigate={closeSidebar}
                  className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current]:bg-foreground/10 aria-[current]:font-semibold"
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </dialog>
    </>
  );
}
