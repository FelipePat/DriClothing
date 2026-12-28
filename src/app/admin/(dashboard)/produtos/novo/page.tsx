import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createProductAction } from "@/modules/admin/actions";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";

export default async function NovoProdutoPage() {
  let categories: Array<{ id: string; name: string }> = [];
  let collections: Array<{ id: string; name: string }> = [];
  try {
    [categories, collections] = await Promise.all([
      prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
      prisma.collection.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })
    ]);
  } catch {
    // db indisponível
  }

  return (
    <div>
      <Link href="/admin/produtos" className="label-meta inline-block mb-4 hover:text-olive-700">← Produtos</Link>
      <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Novo produto</h1>
      <p className="mt-2 text-sm text-concrete-700">Crie o produto base. Depois adicione variantes e imagens na tela de edição.</p>

      <div className="mt-8 max-w-3xl border border-ink-950 bg-surface p-6">
        <ActionForm action={createProductAction} submitLabel="Criar produto" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="label-meta mb-2 block">Nome *</label>
              <input id="name" name="name" required className="input-field" placeholder="Camiseta Arquivo 01" />
            </div>
            <div>
              <label htmlFor="slug" className="label-meta mb-2 block">Slug (auto se vazio)</label>
              <input id="slug" name="slug" className="input-field" placeholder="camiseta-arquivo-01" />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label-meta mb-2 block">Descrição *</label>
            <textarea id="description" name="description" required rows={5} className="input-field" placeholder="Descrição do produto." />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="status" className="label-meta mb-2 block">Status</label>
              <select id="status" name="status" className="input-field" defaultValue="DRAFT">
                <option value="DRAFT">DRAFT</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>
            <div>
              <label htmlFor="categoryId" className="label-meta mb-2 block">Categoria</label>
              <select id="categoryId" name="categoryId" className="input-field" defaultValue="">
                <option value="">(nenhuma)</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="collectionId" className="label-meta mb-2 block">Coleção</label>
              <select id="collectionId" name="collectionId" className="input-field" defaultValue="">
                <option value="">(nenhuma)</option>
                {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="seoTitle" className="label-meta mb-2 block">SEO title (opcional)</label>
              <input id="seoTitle" name="seoTitle" className="input-field" />
            </div>
            <div>
              <label htmlFor="seoDescription" className="label-meta mb-2 block">SEO description (opcional)</label>
              <input id="seoDescription" name="seoDescription" className="input-field" />
            </div>
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
