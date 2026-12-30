"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "./schemas";
import { getPaymentProvider, getPaymentProviderName } from "@/modules/integrations/payments/mercadopago";
import { createOrderWithPayment, CheckoutError } from "./create-order";

export type CheckoutState = { ok: boolean; message: string; orderNumber?: string };

function fail(message: string): CheckoutState {
  return { ok: false, message };
}

export async function createOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const raw = {
    fullName: String(formData.get("fullName") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    document: String(formData.get("document") || "") || null,
    cep: String(formData.get("cep") || ""),
    street: String(formData.get("street") || ""),
    number: String(formData.get("number") || ""),
    complement: String(formData.get("complement") || "") || null,
    district: String(formData.get("district") || ""),
    city: String(formData.get("city") || ""),
    state: String(formData.get("state") || ""),
    shippingMethod: String(formData.get("shippingMethod") || ""),
    shippingRuleId: String(formData.get("shippingRuleId") || ""),
    paymentMethod: (String(formData.get("paymentMethod") || "PIX") as "PIX" | "CARD")
  };

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Dados inválidos.");
  }
  const input = parsed.data;

  try {
    const jar = cookies();
    const token = jar.get("dril_cart_token")?.value;
    if (!token) return fail("Carrinho não encontrado. Adicione itens antes de finalizar.");

    const baseUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const provider = getPaymentProvider();
    const providerName = getPaymentProviderName();

    const result = await createOrderWithPayment({
      deps: { prisma, provider, providerName, baseUrl },
      cartToken: token,
      input
    });

    // Limpa cookie de carrinho (carrinho já está CONVERTED)
    jar.set("dril_cart_token", "", { path: "/", maxAge: 0 });

    if (result.checkoutUrl) {
      // Redireciona para MP checkout ou para retorno mock
      redirect(result.checkoutUrl);
    }

    redirect(`/pedido/${result.orderNumber}?created=1`);
  } catch (e: unknown) {
    if (isRedirect(e)) throw e;
    if (e instanceof CheckoutError) return fail(e.message);
    const msg = e instanceof Error ? e.message : "Erro ao criar pedido.";
    return fail(msg);
  }
}

function isRedirect(e: unknown): boolean {
  return typeof e === "object" && e !== null && "digest" in e && typeof (e as { digest?: unknown }).digest === "string" && String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT");
}
