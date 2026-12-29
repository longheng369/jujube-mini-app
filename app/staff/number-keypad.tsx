"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";

const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const keyClass = "min-h-11 touch-manipulation cursor-pointer select-none rounded-md border border-foreground/15 bg-background font-sans text-xl tabular-nums hover:bg-foreground/5 active:bg-brand/15 focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-50";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  decimal?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
};

export default function NumberKeypad({ label, value, onChange, maxLength, decimal = false, disabled = false, invalid = false, describedBy }: Props) {
  const display = useRef<HTMLOutputElement>(null);

  useEffect(() => {
    display.current?.focus({ preventScroll: true });
  }, []);

  function enterDigit(digit: string) {
    if (digit === ".") {
      if (decimal && !value.includes(".") && value.length < maxLength) onChange(`${value || "0"}.`);
      return;
    }

    const fraction = value.split(".")[1];
    if (value.length < maxLength && (fraction === undefined || fraction.length < 3)) {
      onChange(value === "0" ? digit : value + digit);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.altKey || event.ctrlKey || event.metaKey) return;

    if (/^[0-9០-៩]$/.test(event.key)) {
      event.preventDefault();
      enterDigit(event.key.replace(/[០-៩]/, (digit) => String(digit.charCodeAt(0) - 0x17e0)));
    } else if (decimal && (event.key === "." || event.key === ",")) {
      event.preventDefault();
      enterDigit(".");
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      onChange(event.key === "Delete" ? "" : value.slice(0, -1));
    } else if (event.key === "Enter" && event.target === display.current) {
      event.preventDefault();
      event.currentTarget.closest("form")?.requestSubmit();
    }
  }

  return (
    <div className="grid gap-2" onKeyDown={handleKeyDown}>
      <div className="flex items-center justify-between gap-2">
        <span>{label}</span>
        {decimal && (
          <button type="button" className="min-h-11 touch-manipulation cursor-pointer px-2 text-sm text-brand disabled:opacity-50" disabled={disabled || !value} onClick={() => onChange("")}>
            សម្អាត
          </button>
        )}
      </div>
      <output
        ref={display}
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        data-invalid={invalid || undefined}
        aria-describedby={describedBy}
        dir="ltr"
        className="min-h-11 rounded-md border border-foreground/25 bg-background px-3 py-2 text-right font-sans text-2xl leading-none tabular-nums focus-visible:outline-2 focus-visible:outline-brand data-invalid:border-red-600"
      >
        {value || "0"}
      </output>
      <div role="group" aria-label="ក្តារចុចលេខ" className="grid grid-cols-3 gap-2">
        {digits.map((digit) => (
          <button key={digit} type="button" className={keyClass} disabled={disabled} onClick={() => enterDigit(digit)}>
            {digit}
          </button>
        ))}
        <button type="button" className={keyClass} disabled={disabled} onClick={() => decimal ? enterDigit(".") : onChange("")}>
          {decimal ? "." : <span className="font-khmer text-sm">សម្អាត</span>}
        </button>
        <button type="button" className={keyClass} disabled={disabled} onClick={() => enterDigit("0")}>0</button>
        <button
          type="button"
          className={`${keyClass} grid place-items-center border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 active:bg-rose-200 focus-visible:outline-rose-600 dark:border-rose-400/25 dark:bg-rose-400/10 dark:text-rose-300 dark:hover:bg-rose-400/15 dark:active:bg-rose-400/25`}
          aria-label="លុបលេខចុងក្រោយ"
          disabled={disabled}
          onClick={() => onChange(value.slice(0, -1))}
        >
          <span aria-hidden="true" className="relative grid h-5 w-7 place-items-center">
            <span className="absolute inset-y-0 right-0 left-[11px] rounded-r-sm border-2 border-l-0 border-current" />
            <span className="absolute left-1 size-3.5 rotate-45 rounded-bl-[2px] border-b-2 border-l-2 border-current" />
            <span className="relative ml-2.5 grid size-3 place-items-center">
              <span className="absolute h-0.5 w-2.5 rotate-45 rounded-full bg-current" />
              <span className="absolute h-0.5 w-2.5 -rotate-45 rounded-full bg-current" />
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
