"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { clampQuantity, validateCartLine } from "./cart";

const CART_COOKIE = "dril_cart_token";
const CART_MAX_AGE = 60 * 60 * 24 * 30; // 30 dias

export type CartViewItem = {
  id: string;
  variantId: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  name: string;
  slug: string;
  size: string;
  color: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  stockQty: number;
  active: boolean;
  productStatus: "DRAFT" | "ACTIVE" | "ARCHIVED";
  issue: string | null;
};

export type CartView = {
  id: string | null;
  items: CartViewItem[];
  subtotalCents: number;
  totalQuantity: number;
};

function emptyCart(): CartView {
  return { id: null, items: [], subtotalCents: 0, totalQuantity: 0 };
}

function newToken(): string {
  // crypto.randomUUID() disponível no runtime Node/Next.
  return crypto.randomUUID();
}

async function getOrCreateCartId(): Promise<string> {
  const jar = cookies();
  const existing = jar.get(CART_COOKIE)?.value;
  if (existing) {
    const cart = await prisma.cart.findUnique({ where: { sessionToken: existing }, select: { id: true, status: true } });
    if (cart && cart.status === "OPEN") return cart.id;
  }

  // Token inexistente ou carrinho convertido/abandonado: cria novo carrinho.
  const token = newToken();
  const cart = await prisma.cart.create({
    data: {
      sessionToken: token,
      status: "OPEN",
      expiresAt: new Date(Date.now() + CART_MAX_AGE * 1000)
    },
    select: { id: true }
  });

  jar.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CART_MAX_AGE
  });
  return cart.id;
}

export async function getCart(): Promise<CartView> {
  try {
    const jar = cookies();
    const token = jar.get(CART_COOKIE)?.value;
    if (!token) return emptyCart();
    const cart = await prisma.cart.findUnique({
      where: { sessionToken: token },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } }
              }
            }
          },
          orderBy: { createdAt: "asc" }
        }
      }
    });
    if (!cart || cart.status !== "OPEN") return emptyCart();

    const items: CartViewItem[] = cart.items.map((it) => {
      const v = it.variant;
      const p = v.product;
      const issue = validateCartLine({
        variantId: v.id,
        quantity: it.quantity,
        unitPriceCents: v.priceCents,
        stockQty: v.stockQty,
        active: v.active,
        productStatus: p.status
      });
      return {
        id: it.id,
        variantId: v.id,
        quantity: it.quantity,
        unitPriceCents: v.priceCents,
        lineTotalCents: v.priceCents * it.quantity,
        name: p.name,
        slug: p.slug,
        size: v.size,
        color: v.color,
        imageUrl: p.images[0]?.url ?? null,
        imageAlt: p.images[0]?.alt ?? null,
        stockQty: v.stockQty,
        active: v.active,
        productStatus: p.status,
        issue: issue ? issue.message : null
      };
    });

    const subtotalCents = items.reduce((s, i) => s + i.lineTotalCents, 0);
    const totalQuantity = items.reduce((s, i) => s + i.quantity, 0);
    return { id: cart.id, items, subtotalCents, totalQuantity };
  } catch {
    // Sem DB ou erro: carrinho vazio (não quebra vitrine).
    return emptyCart();
  }
}

export type CartActionState = { ok: boolean; message: string };

export async function addToCartAction(variantId: string, quantity: number): Promise<CartActionState> {
  try {
    if (!variantId) return { ok: false, message: "Variante inválida." };
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    const variant = await prisma.productVariant.findUnique({
      where: { id: variantId },
      include: { product: { select: { status: true, name: true } } }
    });
    if (!variant) return { ok: false, message: "Variante não encontrada." };

    const issue = validateCartLine({
      variantId: variant.id,
      quantity: qty,
      unitPriceCents: variant.priceCents,
      stockQty: variant.stockQty,
      active: variant.active,
      productStatus: variant.product.status
    });
    if (issue) return { ok: false, message: issue.message };

    const cartId = await getOrCreateCartId();
    const existing = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId, variantId } },
      select: { id: true, quantity: true }
    });

    const nextQty = clampQuantity((existing?.quantity ?? 0) + qty, variant.stockQty);
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty, unitPriceCentsSnapshot: variant.priceCents }
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId,
          variantId,
          quantity: nextQty,
          unitPriceCentsSnapshot: variant.priceCents
        }
      });
    }

    revalidatePath("/carrinho");
    return { ok: true, message: `${variant.product.name} (${variant.size}) adicionado ao carrinho.` };
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Erro ao adicionar ao carrinho.";
    return { ok: false, message: msg };
  }
}

export async function updateCartItemAction(itemId: string, quantity: number): Promise<CartActionState> {
  try {
    const qty = Math.floor(Number(quantity));
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { variant: { include: { product: { select: { status: true } } } }, cart: { select: { sessionToken: true } } }
    });
    if (!item) return { ok: false, message: "Item não encontrado." };

    const jar = cookies();
    const token = jar.get(CART_COOKIE)?.value;
    if (!token || token !== item.cart.sessionToken) {
      return { ok: false, message: "Carrinho inválido." };
    }

    if (qty <= 0) {
      await prisma.cartItem.delete({ where: { id: itemId } });
      revalidatePath("/carrinho");
      return { ok: true, message: "Item removido." };
    }

    const v = item.variant;
    const issue = validateCartLine({
      variantId: v.id,
      quantity: qty,
      unitPriceCents: v.priceCents,
      stockQty: v.stockQty,
      active: v.active,
      productStatus: v.product.status
    });
    if (issue && issue.code !== "INSUFFICIENT_STOCK") return { ok: false, message: issue.message };
    const clamped = clampQuantity(qty, Math.max(1, v.stockQty));

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: clamped, unitPriceCentsSnapshot: v.priceCents }
    });
    revalidatePath("/carrinho");
    return { ok: true, message: "Quantidade atualizada." };
  } catch (e: unknown) {
    return { ok: false, message: e instanceof Error ? e.message : "Erro ao atualizar item." };
  }
}

export async function removeCartItemAction(itemId: string): Promise<CartActionState> {
  try {
    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: { select: { sessionToken: true } } }
    });
    if (!item) return { ok: false, message: "Item não encontrado." };
    const jar = cookies();
    const token = jar.get(CART_COOKIE)?.value;
    if (!token || token !== item.cart.sessionToken) {
      return { ok: false, message: "Carrinho inválido." };
    }
    await prisma.cartItem.delete({ where: { id: itemId } });
    revalidatePath("/carrinho");
    return { ok: true, message: "Item removido." };
  } catch (e: unknown) {
    return { ok: false, message: e instanceof Error ? e.message : "Erro ao remover item." };
  }
}
