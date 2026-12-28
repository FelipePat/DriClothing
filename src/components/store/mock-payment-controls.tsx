"use client";

import { useTransition, useState } from "react";
import { simulateMockPaymentAction } from "@/modules/orders/actions";

export function MockPaymentControls({ orderNumber }: { orderNumber: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function run(outcome: "PAID" | "FAILED") {
    setMsg(null);
    start(async () => {
      const res = await simulateMockPaymentAction(orderNumber, outcome);
      setMsg(res.message);
      if (res.ok) {
        // refresh para refletir status
        window.location.href = `/pedido/${orderNumber}`;
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary" disabled={pending} onClick={() => run("PAID")}>
          {pending ? "Processando..." : "Simular pagamento aprovado"}
        </button>
        <button type="button" className="btn-secondary" disabled={pending} onClick={() => run("FAILED")}>
          Simular falha
        </button>
      </div>
      {msg && <p className="text-sm text-concrete-700" role="status">{msg}</p>}
    </div>
  );
}
