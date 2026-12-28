"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { ActionState } from "@/modules/admin/actions";

const initial: ActionState = { ok: false, message: "" };

export function SubmitButton({ label, pendingLabel, className }: { label: string; pendingLabel?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className || "btn-primary"} disabled={pending}>
      {pending ? (pendingLabel || "Salvando...") : label}
    </button>
  );
}

export function ActionForm({
  action,
  children,
  className,
  submitLabel,
  pendingLabel
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel: string;
  pendingLabel?: string;
}) {
  const [state, formAction] = useFormState(action, initial);
  return (
    <form action={formAction} className={className}>
      {children}
      {state.message && (
        <p
          className={`mt-3 border px-3 py-2 text-sm ${state.ok ? "border-success-600/30 bg-success-100 text-success-600" : "border-danger-600/30 bg-danger-100 text-danger-600"}`}
          role={state.ok ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}
      <div className="mt-4">
        <SubmitButton label={submitLabel} pendingLabel={pendingLabel} />
      </div>
    </form>
  );
}

export function InlineActionForm({
  action,
  children,
  className
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useFormState(action, initial);
  return (
    <form action={formAction} className={className}>
      {children}
      {state.message && (
        <p className={`mt-2 text-xs ${state.ok ? "text-success-600" : "text-danger-600"}`} role={state.ok ? "status" : "alert"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
