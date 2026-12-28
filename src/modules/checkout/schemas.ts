import { z } from "zod";
import { normalizeCep } from "@/lib/order-utils";

export const checkoutSchema = z.object({
  fullName: z.string().min(3, "Nome completo é obrigatório.").max(120),
  email: z.string().email("E-mail inválido.").max(160),
  phone: z.string().min(8, "Telefone inválido.").max(30),
  document: z.string().max(20).optional().nullable(),
  cep: z.string().transform((v) => normalizeCep(v)).refine((v) => /^\d{8}$/.test(v), "CEP inválido (8 dígitos)."),
  street: z.string().min(2, "Rua é obrigatória.").max(160),
  number: z.string().min(1, "Número é obrigatório.").max(20),
  complement: z.string().max(60).optional().nullable(),
  district: z.string().min(2, "Bairro é obrigatório.").max(80),
  city: z.string().min(2, "Cidade é obrigatória.").max(80),
  state: z.string().min(2, "UF é obrigatória.").max(2).transform((v) => v.toUpperCase()),
  shippingMethod: z.enum(["MOTOBOY", "CORREIOS"], { message: "Selecione o frete." }),
  shippingRuleId: z.string().min(1, "Selecione uma opção de frete."),
  paymentMethod: z.enum(["PIX", "CARD"]).default("PIX")
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
