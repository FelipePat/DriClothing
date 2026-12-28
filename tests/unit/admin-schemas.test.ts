import { describe, expect, it } from "vitest";
import { parseBRLToCents, slugify, productSchema, variantSchema, stockAdjustSchema } from "@/modules/admin/schemas";

describe("admin schemas", () => {
  it("parseBRLToCents converte formatos comuns", () => {
    expect(parseBRLToCents("189,90")).toBe(18990);
    expect(parseBRLToCents("189.90")).toBe(18990);
    expect(parseBRLToCents("189")).toBe(18900);
    expect(parseBRLToCents("R$ 1.234,56")).toBe(123456);
  });

  it("parseBRLToCents retorna NaN para vazio/inválido", () => {
    expect(Number.isNaN(parseBRLToCents(""))).toBe(true);
    expect(Number.isNaN(parseBRLToCents("abc"))).toBe(true);
  });

  it("slugify gera slug estável", () => {
    expect(slugify("Camiseta Arquivo 01")).toBe("camiseta-arquivo-01");
    expect(slugify(" Coleção Verão ")).toBe("colecao-verao");
  });

  it("productSchema valida produto válido", () => {
    const r = productSchema.safeParse({
      name: "Camiseta Teste",
      slug: "camiseta-teste",
      description: "Descrição válida",
      status: "ACTIVE",
      categoryId: null,
      collectionId: null,
      seoTitle: null,
      seoDescription: null
    });
    expect(r.success).toBe(true);
  });

  it("productSchema rejeita slug inválido", () => {
    const r = productSchema.safeParse({
      name: "Teste",
      slug: "Slug Inválido!",
      description: "Descrição válida",
      status: "ACTIVE"
    });
    expect(r.success).toBe(false);
  });

  it("variantSchema rejeita preço negativo e aceita válido", () => {
    const ok = variantSchema.safeParse({ sku: "SKU-1", size: "M", priceCents: 18990, stockQty: 2, active: true });
    expect(ok.success).toBe(true);
    const bad = variantSchema.safeParse({ sku: "SKU-1", size: "M", priceCents: -1, stockQty: 2, active: true });
    expect(bad.success).toBe(false);
  });

  it("stockAdjustSchema rejeita delta zero", () => {
    const bad = stockAdjustSchema.safeParse({ variantId: "v1", delta: 0 });
    expect(bad.success).toBe(false);
    const ok = stockAdjustSchema.safeParse({ variantId: "v1", delta: -2, note: "ajuste" });
    expect(ok.success).toBe(true);
  });
});
