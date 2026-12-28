import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";
import {
  updateProductAction,
  deleteProductAction,
  createVariantAction,
  updateVariantAction,
  deleteVariantAction,
  adjustStockAction,
  addImageAction,
  deleteImageAction
} from "@/modules/admin/actions";
import { ActionForm, InlineActionForm, SubmitButton } from "@/components/admin/action-form";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

type Props = { params: { id: string }; searchParams?: { saved?: string } };

export default async function EditarProdutoPage({ params, searchParams }: Props) {
  const [product, categories, collections] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { position: "asc" } },
        variants: {
          orderBy: [{ size: "asc" }],
          include: { inventoryMovements: { orderBy: { createdAt: "desc" }, take: 5 } }
        }
      }
    }).catch(() => null),
    prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true } }).catch(() => []),
    prisma.collection.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }).catch(() => [])
  ]);

  if (!product) notFound();

  const updateProduct = updateProductAction.bind(null, product.id);
  const deleteProduct = deleteProductAction.bind(null, product.id);
  const createVariant = createVariantAction.bind(null, product.id);
  const addImage = addImageAction.bind(null, product.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/produtos" className="label-meta inline-block mb-4 hover:text-olive-700">← Produtos</Link>
          <p className="label-meta mb-2">Editar produto</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">{product.name}</h1>
          <p className="mt-2 font-mono text-[11px] text-concrete-500">ID: {product.id} · slug: {product.slug}</p>
          {searchParams?.saved && (
            <p className="mt-3 border border-success-600/30 bg-success-100 px-3 py-2 text-sm text-success-600">Produto criado. Complete variantes e imagens.</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/catalogo/${product.slug}`} className="btn-secondary" target="_blank">Ver na loja</Link>
          <DeleteButton action={deleteProduct} label="Excluir produto" confirmMessage="Excluir este produto? Variantes e imagens serão removidos. Pedidos existentes podem perder referência de variante." />
        </div>
      </div>

      {/* Produto base */}
      <section className="border border-ink-950 bg-surface p-6">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Dados do produto</h2>
        <ActionForm action={updateProduct} submitLabel="Salvar produto" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="label-meta mb-2 block">Nome *</label>
              <input id="name" name="name" required className="input-field" defaultValue={product.name} />
            </div>
            <div>
              <label htmlFor="slug" className="label-meta mb-2 block">Slug *</label>
              <input id="slug" name="slug" required className="input-field" defaultValue={product.slug} />
            </div>
          </div>
          <div>
            <label htmlFor="description" className="label-meta mb-2 block">Descrição *</label>
            <textarea id="description" name="description" required rows={5} className="input-field" defaultValue={product.description} />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="status" className="label-meta mb-2 block">Status</label>
              <select id="status" name="status" className="input-field" defaultValue={product.status}>
                <option value="DRAFT">DRAFT</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
            <div>
              <label htmlFor="categoryId" className="label-meta mb-2 block">Categoria</label>
              <select id="categoryId" name="categoryId" className="input-field" defaultValue={product.categoryId || ""}>
                <option value="">(nenhuma)</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="collectionId" className="label-meta mb-2 block">Coleção</label>
              <select id="collectionId" name="collectionId" className="input-field" defaultValue={product.collectionId || ""}>
                <option value="">(nenhuma)</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="seoTitle" className="label-meta mb-2 block">SEO title</label>
              <input id="seoTitle" name="seoTitle" className="input-field" defaultValue={product.seoTitle || ""} />
            </div>
            <div>
              <label htmlFor="seoDescription" className="label-meta mb-2 block">SEO description</label>
              <input id="seoDescription" name="seoDescription" className="input-field" defaultValue={product.seoDescription || ""} />
            </div>
          </div>
        </ActionForm>
      </section>

      {/* Variantes */}
      <section className="border border-ink-950 bg-surface p-6">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Variantes / Estoque</h2>
        <p className="mt-2 text-sm text-concrete-700">Cada variante representa tamanho/SKU vendável. Ajuste de estoque gera movimento de inventário.</p>

        <div className="mt-6 space-y-4">
          {product.variants.length === 0 && (
            <p className="text-sm text-concrete-500">Nenhuma variante. Adicione abaixo.</p>
          )}
          {product.variants.map((v) => {
            const updateVariant = updateVariantAction.bind(null, product.id, v.id);
            const deleteVariant = deleteVariantAction.bind(null, product.id, v.id);
            const adjustStock = adjustStockAction.bind(null, product.id);
            return (
              <div key={v.id} className="border border-concrete-200 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-ink-950">{v.size} <span className="font-mono text-[11px] text-concrete-500">({v.sku})</span></p>
                    <p className="text-xs text-concrete-500">{formatBRL(v.priceCents)} · estoque: {v.stockQty} · {v.active ? "ativa" : "inativa"}</p>
                  </div>
                  <DeleteButton action={deleteVariant} label="Excluir variante" confirmMessage="Excluir esta variante?" />
                </div>

                <InlineActionForm action={updateVariant} className="grid gap-3 md:grid-cols-6 md:items-end">
                  <div>
                    <label className="label-meta mb-1 block text-[10px]">SKU</label>
                    <input name="sku" defaultValue={v.sku} className="input-field py-2 text-xs" required />
                  </div>
                  <div>
                    <label className="label-meta mb-1 block text-[10px]">Tamanho</label>
                    <input name="size" defaultValue={v.size} className="input-field py-2 text-xs" required />
                  </div>
                  <div>
                    <label className="label-meta mb-1 block text-[10px]">Preço (centavos)</label>
                    <input name="priceCents" type="number" min="0" defaultValue={v.priceCents} className="input-field py-2 text-xs" required />
                  </div>
                  <div>
                    <label className="label-meta mb-1 block text-[10px]">Estoque (atual)</label>
                    <input name="stockQty" type="number" min="0" defaultValue={v.stockQty} className="input-field py-2 text-xs" required />
                  </div>
                  <div className="flex items-center gap-2 pb-2">
                    <input id={`active-${v.id}`} name="active" type="checkbox" defaultChecked={v.active} className="h-4 w-4" />
                    <label htmlFor={`active-${v.id}`} className="text-xs">Ativa</label>
                  </div>
                  <div>
                    <SubmitButton label="Salvar" pendingLabel="..." className="btn-secondary w-full py-2 text-xs" />
                  </div>
                </InlineActionForm>

                <details className="mt-3">
                  <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700">Ajustar estoque (movimento)</summary>
                  <InlineActionForm action={adjustStock} className="mt-3 grid gap-3 md:grid-cols-4 md:items-end">
                    <input type="hidden" name="variantId" value={v.id} />
                    <div>
                      <label className="label-meta mb-1 block text-[10px]">Delta (+/-)</label>
                      <input name="delta" type="number" required className="input-field py-2 text-xs" placeholder="ex.: -1 ou 5" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-meta mb-1 block text-[10px]">Nota</label>
                      <input name="note" className="input-field py-2 text-xs" placeholder="Motivo do ajuste" />
                    </div>
                    <div>
                      <SubmitButton label="Aplicar ajuste" pendingLabel="..." className="btn-secondary w-full py-2 text-xs" />
                    </div>
                  </InlineActionForm>
                  {v.inventoryMovements.length > 0 && (
                    <div className="mt-3 overflow-x-auto">
                      <table className="min-w-full text-left text-[11px]">
                        <thead className="text-concrete-500">
                          <tr><th className="py-1 pr-3">Quando</th><th className="py-1 pr-3">Delta</th><th className="py-1 pr-3">Motivo</th><th className="py-1">Nota</th></tr>
                        </thead>
                        <tbody>
                          {v.inventoryMovements.map((m) => (
                            <tr key={m.id} className="border-t border-concrete-200">
                              <td className="py-1 pr-3 font-mono text-concrete-500">{new Date(m.createdAt).toLocaleString("pt-BR")}</td>
                              <td className={`py-1 pr-3 font-mono ${m.delta > 0 ? "text-success-600" : "text-danger-600"}`}>{m.delta > 0 ? `+${m.delta}` : m.delta}</td>
                              <td className="py-1 pr-3">{m.reason}</td>
                              <td className="py-1 text-concrete-500">{m.note || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </details>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-concrete-200 pt-5">
          <h3 className="label-meta mb-3">Nova variante</h3>
          <ActionForm action={createVariant} submitLabel="Adicionar variante" className="grid gap-3 md:grid-cols-6 md:items-end">
            <div>
              <label className="label-meta mb-1 block text-[10px]">SKU *</label>
              <input name="sku" required className="input-field py-2 text-xs" placeholder="DRIL-ARQ01-P" />
            </div>
            <div>
              <label className="label-meta mb-1 block text-[10px]">Tamanho *</label>
              <input name="size" required className="input-field py-2 text-xs" placeholder="P" />
            </div>
            <div>
              <label className="label-meta mb-1 block text-[10px]">Preço (centavos) *</label>
              <input name="priceCents" type="number" min="0" required className="input-field py-2 text-xs" defaultValue={18990} />
            </div>
            <div>
              <label className="label-meta mb-1 block text-[10px]">Estoque inicial</label>
              <input name="stockQty" type="number" min="0" className="input-field py-2 text-xs" defaultValue={0} />
            </div>
            <div className="flex items-center gap-2 pb-2">
              <input id="new-active" name="active" type="checkbox" defaultChecked className="h-4 w-4" />
              <label htmlFor="new-active" className="text-xs">Ativa</label>
            </div>
            <div className="md:col-span-1">
              <span className="hidden md:block" />
            </div>
          </ActionForm>
        </div>
      </section>

      {/* Imagens */}
      <section className="border border-ink-950 bg-surface p-6">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Imagens</h2>
        <p className="mt-2 text-sm text-concrete-700">Use URL local (`/placeholders/...`) ou URL pública. Sem upload real neste MVP.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {product.images.map((img) => {
            const del = deleteImageAction.bind(null, product.id, img.id);
            return (
              <div key={img.id} className="border border-concrete-200 bg-paper-50">
                <div className="relative aspect-square bg-paper-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                </div>
                <div className="p-3">
                  <p className="truncate font-mono text-[10px] text-concrete-500">{img.url}</p>
                  <p className="mt-1 text-[11px] text-concrete-700">{img.alt}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase text-concrete-500">{img.isPlaceholder ? "Placeholder" : "Imagem"} · pos {img.position}</span>
                    <DeleteButton action={del} label="Remover" confirmMessage="Remover esta imagem?" className="text-[10px] uppercase tracking-[0.06em] text-danger-600 underline underline-offset-2" />
                  </div>
                </div>
              </div>
            );
          })}
          {product.images.length === 0 && <p className="text-sm text-concrete-500">Nenhuma imagem.</p>}
        </div>

        <div className="mt-6 border-t border-concrete-200 pt-5">
          <h3 className="label-meta mb-3">Adicionar imagem</h3>
          <ActionForm action={addImage} submitLabel="Adicionar imagem" className="grid gap-3 md:grid-cols-4 md:items-end">
            <div className="md:col-span-2">
              <label className="label-meta mb-1 block text-[10px]">URL *</label>
              <input name="url" required className="input-field py-2 text-xs" placeholder="/placeholders/produto-frente.svg ou https://..." defaultValue="/placeholders/produto-frente.svg" />
            </div>
            <div>
              <label className="label-meta mb-1 block text-[10px]">Alt</label>
              <input name="alt" className="input-field py-2 text-xs" defaultValue="ARTE DO DONO — PLACEHOLDER" />
            </div>
            <div>
              <label className="label-meta mb-1 block text-[10px]">Posição</label>
              <input name="position" type="number" min="0" defaultValue={product.images.length} className="input-field py-2 text-xs" />
            </div>
            <div className="flex items-center gap-2 pb-2 md:col-span-4">
              <input id="img-placeholder" name="isPlaceholder" type="checkbox" defaultChecked className="h-4 w-4" />
              <label htmlFor="img-placeholder" className="text-xs">Marcar como placeholder</label>
            </div>
          </ActionForm>
        </div>
      </section>
    </div>
  );
}
