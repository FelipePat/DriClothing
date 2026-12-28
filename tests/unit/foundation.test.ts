import { describe, expect, it } from "vitest";
import { formatBRL, slugify, cn } from "@/lib/utils";
import { normalizeCep, isValidCep, DEFAULT_SHIPPING_RULES } from "@/config/shipping-rules";

describe("utils", () => {
  it("formata centavos em BRL", () => {
    expect(formatBRL(18990)).toContain("189,90");
    expect(formatBRL(0)).toContain("0,00");
  });

  it("gera slug estável", () => {
    expect(slugify("Camiseta Arquivo 01")).toBe("camiseta-arquivo-01");
    expect(slugify("  DRIL  --  Rua  ")).toBe("dril-rua");
  });

  it("cn junta classes válidas", () => {
    expect(cn("a", false, undefined, "b")).toBe("a b");
  });
});

describe("shipping-rules", () => {
  it("normaliza CEP", () => {
    expect(normalizeCep("80030-000")).toBe("80030000");
    expect(normalizeCep("80.030-000")).toBe("80030000");
  });

  it("valida CEP com 8 dígitos", () => {
    expect(isValidCep("80030-000")).toBe(true);
    expect(isValidCep("123")).toBe(false);
  });

  it("contém regras padrão do MVP", () => {
    const ids = DEFAULT_SHIPPING_RULES.map((r) => r.id);
    expect(ids).toContain("motoboy-z1");
    expect(ids).toContain("motoboy-z2");
    expect(ids).toContain("motoboy-z3");
    expect(ids).toContain("correios-sedex");
    const z1 = DEFAULT_SHIPPING_RULES.find((r) => r.id === "motoboy-z1");
    expect(z1?.priceCents).toBe(1500);
  });
});
