import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(2, "Nome muito curto.").max(120),
  slug: z.string().min(2, "Slug muito curto.").max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido (use letras minúsculas, números e hífen)."),
  description: z.string().min(5, "Descrição muito curta.").max(5000),
  categoryId: z.string().optional().nullable(),
  collectionId: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(300).optional().nullable()
});

export type ProductInput = z.infer<typeof productSchema>;

export const variantSchema = z.object({
  sku: z.string().min(2, "SKU muito curto.").max(64),
  size: z.string().min(1, "Tamanho obrigatório.").max(16),
  color: z.string().max(32).optional().nullable(),
  priceCents: z.coerce.number().int().min(0, "Preço inválido."),
  stockQty: z.coerce.number().int().min(0, "Estoque não pode ser negativo."),
  active: z.coerce.boolean().default(true)
});

export type VariantInput = z.infer<typeof variantSchema>;

export const imageSchema = z.object({
  url: z.string().min(1, "URL obrigatória.").max(500),
  alt: z.string().min(1, "Alt obrigatório.").max(160),
  position: z.coerce.number().int().min(0).default(0),
  isPlaceholder: z.coerce.boolean().default(false)
});

export type ImageInput = z.infer<typeof imageSchema>;

export const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido."),
  description: z.string().max(500).optional().nullable(),
  active: z.coerce.boolean().default(true),
  position: z.coerce.number().int().min(0).default(0)
});

export const collectionSchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido."),
  description: z.string().max(500).optional().nullable(),
  active: z.coerce.boolean().default(true)
});

export const stockAdjustSchema = z.object({
  variantId: z.string().min(1),
  delta: z.coerce.number().int().refine((v) => v !== 0, "Delta não pode ser 0."),
  note: z.string().max(300).optional().nullable()
});

export function parseBRLToCents(input: string): number {
  // aceita "189,90", "189.90", "18990" (centavos se já inteiro grande?) -> preferimos formato reais
  const cleaned = input.trim().replace(/\s/g, "").replace("R$", "");
  if (!cleaned) return NaN;
  // se tem vírgula, trata como decimal pt-BR
  if (cleaned.includes(",")) {
    const normalized = cleaned.replace(/\./g, "").replace(",", ".");
    const value = Number(normalized);
    return Math.round(value * 100);
  }
  // se tem ponto como decimal (ex 189.90)
  if (/^\d+\.\d{1,2}$/.test(cleaned)) {
    return Math.round(Number(cleaned) * 100);
  }
  // inteiro em reais
  if (/^\d+$/.test(cleaned)) {
    return Number(cleaned) * 100;
  }
  return NaN;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
