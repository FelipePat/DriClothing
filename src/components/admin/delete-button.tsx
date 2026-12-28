"use client";

import { useFormStatus } from "react-dom";

export function DeleteButton({
  action,
  label = "Excluir",
  confirmMessage = "Tem certeza? Esta ação não pode ser desfeita.",
  className
}: {
  action: (formData: FormData) => Promise<void>;
  label?: string;
  confirmMessage?: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmMessage)) e.preventDefault();
      }}
    >
      <DeleteSubmit label={label} className={className} />
    </form>
  );
}

function DeleteSubmit({ label, className }: { label: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className || "border border-danger-600/40 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-danger-600 hover:bg-danger-100 disabled:opacity-50"}
    >
      {pending ? "Excluindo..." : label}
    </button>
  );
}
