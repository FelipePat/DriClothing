import { describe, expect, it } from "vitest";
import { quoteShippingByCep } from "@/modules/shipping/quote";

describe("quoteShippingByCep", () => {
  it("rejeita CEP inválido", () => {
    const r = quoteShippingByCep("123");
    expect(r.valid).toBe(false);
    expect(r.options).toHaveLength(0);
    expect(r.message).toMatch(/inválido/i);
  });

  it("retorna motoboy Z1 para CEP do Centro/Centro Cívico", () => {
    const r = quoteShippingByCep("80030-000");
    expect(r.valid).toBe(true);
    const z1 = r.options.find((o) => o.id === "motoboy-z1");
    expect(z1).toBeTruthy();
    expect(z1?.available).toBe(true);
    expect(z1?.quoted).toBe(true);
    expect(z1?.priceCents).toBe(1500);
  });

  it("retorna motoboy Z2 para CEP de Curitiba urbana (faixa provisória)", () => {
    const r = quoteShippingByCep("81500-000");
    expect(r.valid).toBe(true);
    const z2 = r.options.find((o) => o.id === "motoboy-z2");
    expect(z2?.priceCents).toBe(2000);
    expect(z2?.available).toBe(true);
  });

  it("retorna motoboy Z3 para CEP de RM (faixa provisória)", () => {
    const r = quoteShippingByCep("83500-000");
    expect(r.valid).toBe(true);
    const z3 = r.options.find((o) => o.id === "motoboy-z3");
    expect(z3?.priceCents).toBe(2800);
  });

  it("inclui opção Correios/Melhor Envio como cotação a confirmar (sem valor inventado)", () => {
    const r = quoteShippingByCep("80030-000");
    const correios = r.options.find((o) => o.method === "CORREIOS");
    expect(correios).toBeTruthy();
    expect(correios?.available).toBe(true);
    expect(correios?.quoted).toBe(false);
    expect(correios?.priceCents).toBeNull();
  });

  it("para CEP fora das faixas motoboy, motoboy fica indisponível mas Correios permanece disponível", () => {
    const r = quoteShippingByCep("01001-000"); // São Paulo
    expect(r.valid).toBe(true);
    const motoboy = r.options.find((o) => o.method === "MOTOBOY");
    expect(motoboy?.available).toBe(false);
    const correios = r.options.find((o) => o.method === "CORREIOS");
    expect(correios?.available).toBe(true);
    expect(correios?.priceCents).toBeNull();
  });

  it("normaliza CEP com pontuação", () => {
    const r = quoteShippingByCep("80.030-000");
    expect(r.valid).toBe(true);
    expect(r.cep).toBe("80030000");
  });
});
