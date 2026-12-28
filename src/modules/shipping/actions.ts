"use server";

import { quoteShipping, type ShippingQuoteResult } from "./quote";

export async function quoteShippingAction(cep: string): Promise<ShippingQuoteResult> {
  // Cálculo local (regras configuráveis) + Melhor Envio quando token existir (senão stub).
  return quoteShipping({ cep });
}
