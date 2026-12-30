"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "./auth";
import {
  productSchema,
  variantSchema,
  imageSchema,
  categorySchema,
  collectionSchema,
  stockAdjustSchema,
  slugify
} from "./schemas";
import { canTransitionOrderStatus, canTransitionShippingStatus } from "@/modules/orders/service";

export type ActionState = { ok: boolean; message: string };

function err(message: string): ActionState {
  return { ok: false, message };
}
function ok(message: string): ActionState {
  return { ok: true, message };
}

function getString(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}
function getOptional(fd: FormData, key: string): string | null {
  const v = getString(fd, key);
  return v === "" ? null : v;
}

// ---------- PRODUCTS ----------
export async function createProductAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getString(fd, "description"),
      categoryId: getOptional(fd, "categoryId"),
      collectionId: getOptional(fd, "collectionId"),
      status: getString(fd, "status") || "DRAFT",
      seoTitle: getOptional(fd, "seoTitle"),
      seoDescription: getOptional(fd, "seoDescription")
    };
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    const product = await prisma.product.create({ data: { ...parsed.data } });
    revalidatePath("/catalogo");
    revalidatePath("/admin/produtos");
    redirect(`/admin/produtos/${product.id}?saved=1`);
  } catch (e: unknown) {
    if (isRedirect(e)) throw e;
    if (isPrismaUnique(e)) return err("Slug ou campo único já existe.");
    return err(messageOf(e));
  }
}

export async function updateProductAction(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getString(fd, "description"),
      categoryId: getOptional(fd, "categoryId"),
      collectionId: getOptional(fd, "collectionId"),
      status: getString(fd, "status") || "DRAFT",
      seoTitle: getOptional(fd, "seoTitle"),
      seoDescription: getOptional(fd, "seoDescription")
    };
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    await prisma.product.update({ where: { id: productId }, data: { ...parsed.data } });
    revalidatePath("/catalogo");
    revalidatePath(`/catalogo/${parsed.data.slug}`);
    revalidatePath("/admin/produtos");
    revalidatePath(`/admin/produtos/${productId}`);
    return ok("Produto salvo.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("Slug já existe.");
    return err(messageOf(e));
  }
}

export async function deleteProductAction(productId: string): Promise<void> {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { slug: true } });
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/catalogo");
  if (product?.slug) revalidatePath(`/catalogo/${product.slug}`);
  revalidatePath("/admin/produtos");
  redirect("/admin/produtos?deleted=1");
}

// ---------- VARIANTS ----------
export async function createVariantAction(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const session = await requireAdmin();
    const raw = {
      sku: getString(fd, "sku"),
      size: getString(fd, "size"),
      color: getOptional(fd, "color"),
      priceCents: getString(fd, "priceCents"),
      stockQty: getString(fd, "stockQty"),
      active: fd.get("active") === "on" || getString(fd, "active") === "true"
    };
    const parsed = variantSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.create({
        data: { productId, ...parsed.data }
      });
      if (parsed.data.stockQty > 0) {
        await tx.inventoryMovement.create({
          data: {
            variantId: variant.id,
            delta: parsed.data.stockQty,
            reason: "MANUAL_ADJUST",
            note: "Estoque inicial da variante (admin)",
            createdById: session.user.id
          }
        });
      }
    });

    revalidatePath(`/admin/produtos/${productId}`);
    revalidatePath("/catalogo");
    return ok("Variante criada.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("SKU já existe.");
    return err(messageOf(e));
  }
}

export async function updateVariantAction(productId: string, variantId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const session = await requireAdmin();
    const raw = {
      sku: getString(fd, "sku"),
      size: getString(fd, "size"),
      color: getOptional(fd, "color"),
      priceCents: getString(fd, "priceCents"),
      stockQty: getString(fd, "stockQty"),
      active: fd.get("active") === "on" || getString(fd, "active") === "true"
    };
    const parsed = variantSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    await prisma.$transaction(async (tx) => {
      const current = await tx.productVariant.findUnique({
        where: { id: variantId },
        select: { id: true, productId: true, stockQty: true }
      });
      if (!current || current.productId !== productId) {
        throw new Error("Variante não encontrada.");
      }

      await tx.productVariant.update({
        where: { id: variantId },
        data: { ...parsed.data }
      });

      // Trilha obrigatória: qualquer alteração de estoque via edição registra movimento.
      const delta = parsed.data.stockQty - current.stockQty;
      if (delta !== 0) {
        await tx.inventoryMovement.create({
          data: {
            variantId,
            delta,
            reason: "MANUAL_ADJUST",
            note: `Ajuste automático ao editar variante (estoque ${current.stockQty} -> ${parsed.data.stockQty})`,
            createdById: session.user.id
          }
        });
      }
    });

    revalidatePath(`/admin/produtos/${productId}`);
    revalidatePath("/catalogo");
    return ok("Variante atualizada.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("SKU já existe.");
    return err(messageOf(e));
  }
}

export async function deleteVariantAction(productId: string, variantId: string): Promise<void> {
  await requireAdmin();
  await prisma.productVariant.delete({ where: { id: variantId } });
  revalidatePath(`/admin/produtos/${productId}`);
  revalidatePath("/catalogo");
}

// ---------- STOCK ADJUSTMENT ----------
export async function adjustStockAction(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    const session = await requireAdmin();
    const raw = {
      variantId: getString(fd, "variantId"),
      delta: getString(fd, "delta"),
      note: getOptional(fd, "note")
    };
    const parsed = stockAdjustSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    await prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({ where: { id: parsed.data.variantId } });
      if (!variant || variant.productId !== productId) {
        throw new Error("Variante não encontrada.");
      }
      const nextQty = variant.stockQty + parsed.data.delta;
      if (nextQty < 0) {
        throw new Error(`Ajuste inválido: estoque ficaria negativo (${nextQty}).`);
      }
      await tx.productVariant.update({
        where: { id: variant.id },
        data: { stockQty: nextQty }
      });
      await tx.inventoryMovement.create({
        data: {
          variantId: variant.id,
          delta: parsed.data.delta,
          reason: "MANUAL_ADJUST",
          note: parsed.data.note || "Ajuste manual (admin)",
          createdById: session.user.id
        }
      });
    });

    revalidatePath(`/admin/produtos/${productId}`);
    revalidatePath("/catalogo");
    return ok("Estoque ajustado.");
  } catch (e: unknown) {
    return err(messageOf(e));
  }
}

// ---------- IMAGES ----------
export async function addImageAction(productId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      url: getString(fd, "url"),
      alt: getString(fd, "alt") || "ARTE DO DONO — PLACEHOLDER",
      position: getString(fd, "position") || "0",
      isPlaceholder: fd.get("isPlaceholder") === "on" || getString(fd, "isPlaceholder") === "true"
    };
    const parsed = imageSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");

    await prisma.productImage.create({
      data: {
        productId,
        storageKey: parsed.data.url.startsWith("/") ? parsed.data.url.replace(/^\//, "") : `url:${parsed.data.url.slice(0, 120)}`,
        url: parsed.data.url,
        alt: parsed.data.alt,
        position: parsed.data.position,
        isPlaceholder: parsed.data.isPlaceholder
      }
    });

    revalidatePath(`/admin/produtos/${productId}`);
    revalidatePath("/catalogo");
    return ok("Imagem adicionada.");
  } catch (e: unknown) {
    return err(messageOf(e));
  }
}

export async function deleteImageAction(productId: string, imageId: string): Promise<void> {
  await requireAdmin();
  await prisma.productImage.delete({ where: { id: imageId } });
  revalidatePath(`/admin/produtos/${productId}`);
  revalidatePath("/catalogo");
}

// ---------- CATEGORIES ----------
export async function createCategoryAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getOptional(fd, "description"),
      active: fd.get("active") !== "off",
      position: getString(fd, "position") || "0"
    };
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");
    await prisma.category.create({ data: { ...parsed.data, description: parsed.data.description ?? null } });
    revalidatePath("/admin/categorias");
    revalidatePath("/catalogo");
    return ok("Categoria criada.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("Slug de categoria já existe.");
    return err(messageOf(e));
  }
}

export async function updateCategoryAction(categoryId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getOptional(fd, "description"),
      active: fd.get("active") === "on" || getString(fd, "active") === "true",
      position: getString(fd, "position") || "0"
    };
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");
    await prisma.category.update({ where: { id: categoryId }, data: { ...parsed.data, description: parsed.data.description ?? null } });
    revalidatePath("/admin/categorias");
    revalidatePath("/catalogo");
    return ok("Categoria salva.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("Slug de categoria já existe.");
    return err(messageOf(e));
  }
}

export async function deleteCategoryAction(categoryId: string): Promise<void> {
  await requireAdmin();
  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categorias");
  revalidatePath("/catalogo");
}

// ---------- COLLECTIONS ----------
export async function createCollectionAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getOptional(fd, "description"),
      active: fd.get("active") !== "off"
    };
    const parsed = collectionSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");
    await prisma.collection.create({ data: { ...parsed.data, description: parsed.data.description ?? null } });
    revalidatePath("/admin/colecoes");
    revalidatePath("/catalogo");
    return ok("Coleção criada.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("Slug de coleção já existe.");
    return err(messageOf(e));
  }
}

export async function updateCollectionAction(collectionId: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const raw = {
      name: getString(fd, "name"),
      slug: getString(fd, "slug") || slugify(getString(fd, "name")),
      description: getOptional(fd, "description"),
      active: fd.get("active") === "on" || getString(fd, "active") === "true"
    };
    const parsed = collectionSchema.safeParse(raw);
    if (!parsed.success) return err(parsed.error.issues[0]?.message || "Dados inválidos.");
    await prisma.collection.update({ where: { id: collectionId }, data: { ...parsed.data, description: parsed.data.description ?? null } });
    revalidatePath("/admin/colecoes");
    revalidatePath("/catalogo");
    return ok("Coleção salva.");
  } catch (e: unknown) {
    if (isPrismaUnique(e)) return err("Slug de coleção já existe.");
    return err(messageOf(e));
  }
}

export async function deleteCollectionAction(collectionId: string): Promise<void> {
  await requireAdmin();
  await prisma.collection.delete({ where: { id: collectionId } });
  revalidatePath("/admin/colecoes");
  revalidatePath("/catalogo");
}

// ---------- helpers ----------
function isRedirect(e: unknown): boolean {
  return typeof e === "object" && e !== null && "digest" in e && typeof (e as { digest?: unknown }).digest === "string" && String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT");
}
function isPrismaUnique(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "P2002";
}
function messageOf(e: unknown): string {
  if (e instanceof Error) return e.message;
  return "Erro inesperado.";
}


export async function updateOrderStatusAction(orderNumber: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const nextStatus = getString(fd, "status");
    const notesInternal = getOptional(fd, "notesInternal");

    if (!nextStatus) return err("Status obrigat3rio.");

    const order = await prisma.order.findUnique({ where: { number: orderNumber }, select: { id: true, status: true, paymentStatus: true } });
    if (!order) return err("Pedido nǜo encontrado.");

    if (nextStatus === order.status) {
      if (notesInternal !== null) {
        await prisma.order.update({ where: { id: order.id }, data: { notesInternal } });
        revalidatePath(`/admin/pedidos/${orderNumber}`);
        return ok("Observa��ǜo atualizada.");
      }
      return ok("Nenhuma altera��ǜo.");
    }

    if (!canTransitionOrderStatus(order.status, nextStatus)) {
      return err(`Transi��ǜo invǭlida: ${order.status} ��' ${nextStatus}.`);
    }

    // Regra de seguran��a: marcar como PAID manualmente s�� se paymentStatus jǭ estiver PAID
    if (nextStatus === "PAID" && order.paymentStatus !== "PAID") {
      return err("Nǜo Ǹ poss��vel marcar pedido como PAGO sem confirma��ǜo de pagamento (paymentStatus=PAID).");
    }

    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: nextStatus as any,
        ...(notesInternal !== null ? { notesInternal } : {})
      }
    });

    revalidatePath(`/admin/pedidos/${orderNumber}`);
    revalidatePath("/admin/pedidos");
    revalidatePath(`/pedido/${orderNumber}`);
    return ok(`Status atualizado para ${nextStatus}.`);
  } catch (e: unknown) {
    return err(messageOf(e));
  }
}

export async function updateOrderShippingStatusAction(orderNumber: string, _prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const nextStatus = getString(fd, "shippingStatus");
    if (!nextStatus) return err("Status de fulfillment obrigatǭrio.");

    const order = await prisma.order.findUnique({ where: { number: orderNumber }, select: { id: true, shippingStatus: true, status: true } });
    if (!order) return err("Pedido nǜo encontrado.");

    if (nextStatus === order.shippingStatus) return ok("Nenhuma altera��ǜo.");
    if (!canTransitionShippingStatus(order.shippingStatus, nextStatus)) {
      return err(`Transi��ǜo de fulfillment invǭlida: ${order.shippingStatus} ��' ${nextStatus}.`);
    }

    // CoerǦncia m��nima: nǜo marcar enviado/entregue se pedido nǜo estǭ pago/processando/enviado
    if ((nextStatus === "SHIPPED" || nextStatus === "DELIVERED") && !["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status)) {
      return err("Fulfillment de envio/entrega requer pedido pago ou em processamento.");
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { shippingStatus: nextStatus as any }
    });

    revalidatePath(`/admin/pedidos/${orderNumber}`);
    revalidatePath("/admin/pedidos");
    revalidatePath(`/pedido/${orderNumber}`);
    return ok(`Fulfillment atualizado para ${nextStatus}.`);
  } catch (e: unknown) {
    return err(messageOf(e));
  }
}
