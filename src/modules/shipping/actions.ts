"use server";

import { quoteShippingByCep, type ShippingQuoteResult } from "./quote";

export async function quoteShippingAction(cep: string): Promise<ShippingQuoteResult> {
  // Cálculo local (regras configuráveis) + stub Melhor Envio. Sem chamadas externas.
  return quoteShippingByCep(cep);
}
