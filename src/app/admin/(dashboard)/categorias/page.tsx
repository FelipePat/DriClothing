import { prisma } from "@/lib/prisma";
import { createCategoryAction, updateCategoryAction, deleteCategoryAction } from "@/modules/admin/actions";
import { ActionForm, InlineActionForm, SubmitButton } from "@/components/admin/action-form";
import { DeleteButton } from "@/components/admin/delete-button";

export const dynamic = "force-dynamic";

export default async function AdminCategoriasPage() {
  let categories: Array<{ id: string; name: string; slug: string; description: string | null; active: boolean; position: number; _count: { products: number } }> = [];
  let dbOk = true;
  try {
    categories = await prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } }
    });
  } catch {
    dbOk = false;
  }

  return (
    <div>
      <p className="label-meta mb-2">Catálogo</p>
      <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Categorias</h1>
      <p className="mt-2 text-sm text-concrete-700">Categorias básicas para organizar o catálogo.</p>

      {!dbOk && (
        <div className="mt-6 border border-warn-600/40 bg-[#FBF6EE] px-4 py-3 text-sm text-concrete-700">
          Banco não conectado.
        </div>
      )}

      <div className="mt-8 space-y-4">
        {categories.map((c) => {
          const update = updateCategoryAction.bind(null, c.id);
          const del = deleteCategoryAction.bind(null, c.id);
          return (
            <div key={c.id} className="border border-concrete-200 bg-surface p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-ink-950">{c.name} <span className="font-mono text-[11px] text-concrete-500">/{c.slug}</span> <span className="text-concrete-500">({c._count.products} produtos)</span></p>
                <DeleteButton action={del} label="Excluir" confirmMessage="Excluir categoria? Produtos ficarão sem categoria." />
              </div>
              <InlineActionForm action={update} className="grid gap-3 md:grid-cols-6 md:items-end">
                <div>
                  <label className="label-meta mb-1 block text-[10px]">Nome</label>
                  <input name="name" defaultValue={c.name} className="input-field py-2 text-xs" required />
                </div>
                <div>
                  <label className="label-meta mb-1 block text-[10px]">Slug</label>
                  <input name="slug" defaultValue={c.slug} className="input-field py-2 text-xs" required />
                </div>
                <div className="md:col-span-2">
                  <label className="label-meta mb-1 block text-[10px]">Descrição</label>
                  <input name="description" defaultValue={c.description || ""} className="input-field py-2 text-xs" />
                </div>
                <div>
                  <label className="label-meta mb-1 block text-[10px]">Posição</label>
                  <input name="position" type="number" min="0" defaultValue={c.position} className="input-field py-2 text-xs" />
                </div>
                <div className="flex items-end gap-3">
                  <label className="flex items-center gap-2 pb-2 text-xs"><input name="active" type="checkbox" defaultChecked={c.active} className="h-4 w-4" />Ativa</label>
                  <SubmitButton label="Salvar" pendingLabel="..." className="btn-secondary py-2 text-xs" />
                </div>
              </InlineActionForm>
            </div>
          );
        })}
        {categories.length === 0 && dbOk && <p className="text-sm text-concrete-500">Nenhuma categoria.</p>}
      </div>

      <div className="mt-8 border border-ink-950 bg-surface p-6">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Nova categoria</h2>
        <ActionForm action={createCategoryAction} submitLabel="Criar categoria" className="mt-4 grid gap-3 md:grid-cols-5 md:items-end">
          <div>
            <label className="label-meta mb-1 block text-[10px]">Nome *</label>
            <input name="name" required className="input-field py-2 text-xs" />
          </div>
          <div>
            <label className="label-meta mb-1 block text-[10px]">Slug (auto se vazio)</label>
            <input name="slug" className="input-field py-2 text-xs" />
          </div>
          <div className="md:col-span-2">
            <label className="label-meta mb-1 block text-[10px]">Descrição</label>
            <input name="description" className="input-field py-2 text-xs" />
          </div>
          <div>
            <label className="label-meta mb-1 block text-[10px]">Posição</label>
            <input name="position" type="number" min="0" defaultValue={0} className="input-field py-2 text-xs" />
          </div>
        </ActionForm>
      </div>
    </div>
  );
}
