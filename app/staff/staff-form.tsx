"use client";

import { useRef } from "react";
import { useForm } from "react-hook-form";
import { db, type StaffDetails, type StaffMember } from "./db";

export const actionButton =
  "min-h-11 shrink-0 cursor-pointer px-4 py-2 text-sm font-medium text-white hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-60";
export const primaryButton = `${actionButton} bg-brand focus-visible:outline-brand`;
export const inputClass =
  "min-h-11 w-full border border-foreground/35 px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-brand";
const emptyStaff: StaffDetails = { name: "", phone: "" };

export default function StaffForm({ member, className }: { member?: StaffMember; className: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffDetails>({ defaultValues: emptyStaff });

  function openForm() {
    reset(member ? { name: member.name, phone: member.phone } : emptyStaff);
    dialog.current?.showModal();
  }

  async function saveStaffMember(details: StaffDetails) {
    try {
      if (!member) {
        await db.staff.add(details);
      } else if ((await db.staff.update(member.id, details)) === 0) {
        setError("root", { message: "រកមិនឃើញកម្មករនេះទេ។" });
        return;
      }
    } catch {
      setError("root", { message: "មិនអាចរក្សាទុកបាន។ សូមព្យាយាមម្តងទៀត។" });
      return;
    }
    dialog.current?.close();
  }

  return (
    <>
      <button
        type="button"
        lang="km"
        aria-haspopup="dialog"
        className={className}
        onClick={openForm}
      >
        {member ? "កែប្រែ" : "បន្ថែមកម្មករ"}
      </button>
      <dialog
        ref={dialog}
        lang="km"
        aria-labelledby="staff-form-title"
        className="m-auto w-[calc(100%-2rem)] max-w-sm overflow-y-auto border border-foreground/20 bg-background p-5 font-khmer text-foreground shadow-xl backdrop:bg-black/45"
        onCancel={(event) => {
          if (isSubmitting) event.preventDefault();
        }}
      >
        <h2 id="staff-form-title" className="mb-5 text-lg font-semibold">
          {!member ? "បន្ថែមកម្មករ" : "កែប្រែព័ត៌មានកម្មករ"}
        </h2>
        <form
          noValidate
          onSubmit={(event) => void handleSubmit(saveStaffMember)(event)}
          className="grid gap-4 text-sm"
        >
          <div className="grid gap-2">
            <label htmlFor="staff-name">ឈ្មោះ</label>
            <input
              id="staff-name"
              autoComplete="name"
              required
              className={inputClass}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "staff-name-error" : undefined}
              {...register("name", {
                setValueAs: (value: string) => value.trim(),
                required: "សូមបញ្ចូលឈ្មោះ។",
              })}
            />
            {errors.name && <p id="staff-name-error" role="alert" className="text-red-700 dark:text-red-400">{errors.name.message}</p>}
          </div>
          <div className="grid gap-2">
            <label htmlFor="staff-phone">លេខទូរស័ព្ទ</label>
            <input
              id="staff-phone"
              type="tel"
              autoComplete="tel"
              required
              className={inputClass}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "staff-phone-error" : undefined}
              {...register("phone", {
                setValueAs: (value: string) => value.trim(),
                required: "សូមបញ្ចូលលេខទូរស័ព្ទ។",
                validate: (value) => /\p{Decimal_Number}/u.test(value) || "សូមបញ្ចូលលេខទូរស័ព្ទឱ្យបានត្រឹមត្រូវ។",
              })}
            />
            {errors.phone && <p id="staff-phone-error" role="alert" className="text-red-700 dark:text-red-400">{errors.phone.message}</p>}
          </div>
          {errors.root && <p role="alert" className="text-red-700 dark:text-red-400">{errors.root.message}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="min-h-11 cursor-pointer border border-foreground/25 px-4 hover:bg-foreground/5 disabled:opacity-60"
              disabled={isSubmitting}
              onClick={() => dialog.current?.close()}
            >
              បោះបង់
            </button>
            <button type="submit" className={primaryButton} disabled={isSubmitting}>
              រក្សាទុក
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
