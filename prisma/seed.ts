import { PrismaClient, ProductStatus, Role, InventoryReason } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@dril.local";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || "dril-admin-dev";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "Admin DRIL (seed)", role: Role.ADMIN, isActive: true },
    create: {
      name: "Admin DRIL (seed)",
      email: adminEmail,
      passwordHash,
      role: Role.ADMIN,
      isActive: true
    }
  });

  const category = await prisma.category.upsert({
    where: { slug: "camisetas" },
    update: { name: "Camisetas", active: true, position: 1 },
    create: {
      name: "Camisetas",
      slug: "camisetas",
      description: "Categoria seed - camisetas DRIL",
      active: true,
      position: 1
    }
  });

  const collection = await prisma.collection.upsert({
    where: { slug: "arquivo-01" },
    update: { name: "Arquivo 01", active: true },
    create: {
      name: "Arquivo 01",
      slug: "arquivo-01",
      description: "Coleção seed/placeholder. Arte do dono pendente.",
      active: true
    }
  });

  const product = await prisma.product.upsert({
    where: { slug: "camiseta-arquivo-01" },
    update: {
      name: "Camiseta Arquivo 01 (Seed)",
      description:
        "Produto placeholder para desenvolvimento. NÃO é item real. Arte/estampa do dono pendente (ARTE DO DONO — PLACEHOLDER).",
      status: ProductStatus.ACTIVE,
      categoryId: category.id,
      collectionId: collection.id
    },
    create: {
      name: "Camiseta Arquivo 01 (Seed)",
      slug: "camiseta-arquivo-01",
      description:
        "Produto placeholder para desenvolvimento. NÃO é item real. Arte/estampa do dono pendente (ARTE DO DONO — PLACEHOLDER).",
      status: ProductStatus.ACTIVE,
      categoryId: category.id,
      collectionId: collection.id,
      seoTitle: "Camiseta Arquivo 01 | DRIL",
      seoDescription: "Produto placeholder do catálogo DRIL."
    }
  });

  await prisma.productImage.deleteMany({ where: { productId: product.id } });
  await prisma.productImage.create({
    data: {
      productId: product.id,
      storageKey: "placeholders/produto-frente.svg",
      url: "/placeholders/produto-frente.svg",
      alt: "ARTE DO DONO — PLACEHOLDER (frente)",
      position: 1,
      isPlaceholder: true
    }
  });

  const sizes = [
    { size: "P", sku: "DRIL-ARQ01-P", stockQty: 10 },
    { size: "M", sku: "DRIL-ARQ01-M", stockQty: 8 },
    { size: "G", sku: "DRIL-ARQ01-G", stockQty: 5 },
    { size: "GG", sku: "DRIL-ARQ01-GG", stockQty: 2 }
  ];

  for (const v of sizes) {
    const variant = await prisma.productVariant.upsert({
      where: { sku: v.sku },
      update: {
        productId: product.id,
        size: v.size,
        priceCents: 18990,
        stockQty: v.stockQty,
        active: true,
        weightGrams: 300,
        widthCm: 20,
        heightCm: 4,
        lengthCm: 28
      },
      create: {
        productId: product.id,
        sku: v.sku,
        size: v.size,
        color: "PRETO",
        priceCents: 18990,
        stockQty: v.stockQty,
        active: true,
        weightGrams: 300,
        widthCm: 20,
        heightCm: 4,
        lengthCm: 28
      }
    });

    const existingMove = await prisma.inventoryMovement.findFirst({
      where: { variantId: variant.id, reason: InventoryReason.SEED }
    });
    if (!existingMove) {
      await prisma.inventoryMovement.create({
        data: {
          variantId: variant.id,
          delta: v.stockQty,
          reason: InventoryReason.SEED,
          note: "Estoque inicial seed (placeholder)"
        }
      });
    }
  }

  console.log("Seed concluído:", { admin: admin.email, category: category.slug, product: product.slug });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
