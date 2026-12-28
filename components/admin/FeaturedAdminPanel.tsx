"use client";

import { useCallback, useEffect, useState } from "react";
import type { HomeFeaturedItem, HomeFeaturedSection } from "@/types/home-featured";

type ProductOption = { id: number; name: string; mode: string };
type EbookOption = { id: number; title: string; active: boolean };

export default function FeaturedAdminPanel({ inputCls }: { inputCls: string }) {
  const [section, setSection] = useState<Partial<HomeFeaturedSection>>({
    enabled: false,
    badge: "PROMOCIÓN",
    title: "Promociones en Dulces Antojos",
    subtitle: "",
    show_image: true,
    show_description: true,
    show_price: true,
    show_badge: true,
  });
  const [items, setItems] = useState<HomeFeaturedItem[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [ebooks, setEbooks] = useState<EbookOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [newType, setNewType] = useState<"product" | "ebook">("product");
  const [newProductId, setNewProductId] = useState("");
  const [newEbookId, setNewEbookId] = useState("");
  const [newBadge, setNewBadge] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/home-featured");
      if (!res.ok) return;
      const data = await res.json();
      if (data.section) setSection(data.section);
      setItems(data.items ?? []);
      setProducts(data.products ?? []);
      setEbooks(data.ebooks ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function saveSection() {
    const res = await fetch("/api/admin/home-featured", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section }),
    });
    if (res.ok) {
      alert("Sección guardada");
      load();
    } else {
      const data = await res.json();
      alert(data.error || "Error al guardar");
    }
  }

  async function addItem() {
    const body =
      newType === "product"
        ? {
            item_type: "product",
            product_id: Number(newProductId),
            item_badge: newBadge || null,
          }
        : {
            item_type: "ebook",
            ebook_id: Number(newEbookId),
            item_badge: newBadge || null,
          };

    const res = await fetch("/api/admin/home-featured", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setNewBadge("");
      setNewProductId("");
      setNewEbookId("");
      load();
    } else {
      const data = await res.json();
      alert(data.error || "No se pudo agregar");
    }
  }

  async function removeItem(id: number) {
    if (!confirm("¿Quitar este ítem de la sección?")) return;
    await fetch(`/api/admin/home-featured?id=${id}`, { method: "DELETE" });
    load();
  }

  async function moveItem(id: number, delta: number) {
    const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((i) => i.id === id);
    const swap = sorted[idx + delta];
    if (idx < 0 || !swap) return;
    const current = sorted[idx];
    await fetch("/api/admin/home-featured", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: { id: current.id, sort_order: swap.sort_order },
      }),
    });
    await fetch("/api/admin/home-featured", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: { id: swap.id, sort_order: current.sort_order },
      }),
    });
    load();
  }

  function itemLabel(row: HomeFeaturedItem): string {
    if (row.item_type === "product") {
      const p = products.find((x) => x.id === row.product_id);
      return p ? `Producto: ${p.name}` : `Producto #${row.product_id}`;
    }
    const e = ebooks.find((x) => x.id === row.ebook_id);
    return e ? `E-book: ${e.title}` : `E-book #${row.ebook_id}`;
  }

  const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-theme pb-3">
        <h2 className="font-bebas text-2xl tracking-wide text-theme">
          Sección destacada
        </h2>
        {loading && <p className="text-sm text-theme-muted">Cargando…</p>}
      </div>

      <div className="mb-6 rounded-lg border border-gold/30 bg-theme-card p-4 sm:p-6">
        <label className="mb-4 flex items-center gap-2 text-sm text-theme">
          <input
            type="checkbox"
            checked={section.enabled === true}
            onChange={(e) =>
              setSection((s) => ({ ...s, enabled: e.target.checked }))
            }
          />
          Mostrar sección en el inicio
        </label>
        <SectionFields section={section} setSection={setSection} inputCls={inputCls} />
        <button
          type="button"
          onClick={saveSection}
          className="mt-4 rounded bg-gold px-4 py-2 text-sm font-bold text-black"
        >
          Guardar sección
        </button>
      </div>

      <div className="rounded-lg border border-theme bg-theme-card p-4">
        <h3 className="mb-3 font-bebas text-xl text-theme">Ítems destacados</h3>
        {/* add item form and list - inline below */}
        <FeaturedItemsEditor
          inputCls={inputCls}
          sorted={sorted}
          newType={newType}
          setNewType={setNewType}
          newProductId={newProductId}
          setNewProductId={setNewProductId}
          newEbookId={newEbookId}
          setNewEbookId={setNewEbookId}
          newBadge={newBadge}
          setNewBadge={setNewBadge}
          products={products}
          ebooks={ebooks}
          onAdd={addItem}
          itemLabel={itemLabel}
          onRemove={removeItem}
          onMove={moveItem}
        />
      </div>
    </section>
  );
}

function SectionFields({
  section,
  setSection,
  inputCls,
}: {
  section: Partial<HomeFeaturedSection>;
  setSection: React.Dispatch<React.SetStateAction<Partial<HomeFeaturedSection>>>;
  inputCls: string;
}) {
  const toggle = (key: keyof HomeFeaturedSection) => (checked: boolean) =>
    setSection((s) => ({ ...s, [key]: checked }));

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs text-theme-muted">Etiqueta</label>
          <input
            className={inputCls}
            value={section.badge || ""}
            onChange={(e) =>
              setSection((s) => ({ ...s, badge: e.target.value }))
            }
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs text-theme-muted">Título</label>
          <input
            className={inputCls}
            value={section.title || ""}
            onChange={(e) =>
              setSection((s) => ({ ...s, title: e.target.value }))
            }
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs text-theme-muted">Subtítulo</label>
          <textarea
            className={`${inputCls} min-h-[72px]`}
            value={section.subtitle || ""}
            onChange={(e) =>
              setSection((s) => ({ ...s, subtitle: e.target.value }))
            }
          />
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {(
          [
            ["show_image", "Mostrar imagen"],
            ["show_description", "Mostrar descripción"],
            ["show_price", "Mostrar precio"],
            ["show_badge", "Mostrar etiqueta en ítem"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm text-theme">
            <input
              type="checkbox"
              checked={section[key] !== false}
              onChange={(e) => toggle(key)(e.target.checked)}
            />
            {label}
          </label>
        ))}
      </div>
    </>
  );
}

function FeaturedItemsEditor({
  inputCls,
  sorted,
  newType,
  setNewType,
  newProductId,
  setNewProductId,
  newEbookId,
  setNewEbookId,
  newBadge,
  setNewBadge,
  products,
  ebooks,
  onAdd,
  itemLabel,
  onRemove,
  onMove,
}: {
  inputCls: string;
  sorted: HomeFeaturedItem[];
  newType: "product" | "ebook";
  setNewType: (v: "product" | "ebook") => void;
  newProductId: string;
  setNewProductId: (v: string) => void;
  newEbookId: string;
  setNewEbookId: (v: string) => void;
  newBadge: string;
  setNewBadge: (v: string) => void;
  products: ProductOption[];
  ebooks: EbookOption[];
  onAdd: () => void;
  itemLabel: (row: HomeFeaturedItem) => string;
  onRemove: (id: number) => void;
  onMove: (id: number, delta: number) => void;
}) {
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <select
          className={inputCls}
          value={newType}
          onChange={(e) => setNewType(e.target.value as "product" | "ebook")}
        >
          <option value="product">Producto</option>
          <option value="ebook">E-book</option>
        </select>
        {newType === "product" ? (
          <select
            className={`min-w-[200px] flex-1 ${inputCls}`}
            value={newProductId}
            onChange={(e) => setNewProductId(e.target.value)}
          >
            <option value="">Elegir producto…</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.mode})
              </option>
            ))}
          </select>
        ) : (
          <select
            className={`min-w-[200px] flex-1 ${inputCls}`}
            value={newEbookId}
            onChange={(e) => setNewEbookId(e.target.value)}
          >
            <option value="">Elegir e-book…</option>
            {ebooks.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
                {!e.active ? " (borrador)" : ""}
              </option>
            ))}
          </select>
        )}
        <input
          className={`w-36 ${inputCls}`}
          placeholder="Etiqueta ítem"
          value={newBadge}
          onChange={(e) => setNewBadge(e.target.value)}
        />
        <button
          type="button"
          onClick={onAdd}
          className="rounded bg-gold px-3 py-2 text-sm font-bold text-black"
        >
          Agregar
        </button>
      </div>
      <ul className="space-y-2">
        {sorted.map((row, idx) => (
          <li
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded border border-theme p-3 text-sm"
          >
            <span className="text-theme">
              {itemLabel(row)}
              {row.item_badge && (
                <span className="ml-2 text-xs text-gold">[{row.item_badge}]</span>
              )}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => onMove(row.id, -1)}
                className="rounded border border-theme px-2 py-1 text-xs"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={idx >= sorted.length - 1}
                onClick={() => onMove(row.id, 1)}
                className="rounded border border-theme px-2 py-1 text-xs"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onRemove(row.id)}
                className="rounded border border-red-500/40 px-2 py-1 text-xs text-red-400"
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}