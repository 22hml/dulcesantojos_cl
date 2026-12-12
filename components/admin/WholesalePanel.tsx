"use client";

import { useCallback, useEffect, useState } from "react";
import { EXPERIENCIA_CONFIG_EJEMPLO, type ExperienciaConfigKey } from "@/lib/experiencia-config";

type Account = {
  id: number;
  email: string;
  business_name: string;
  rut: string | null;
  status: string;
  access_code: string | null;
  created_at: string;
};

type ConfigRow = {
  key: string;
  value_numeric: number;
  is_ejemplo: boolean;
};

const TIER_KEYS: ExperienciaConfigKey[] = [
  "wholesale_tier_10_pct",
  "wholesale_tier_25_pct",
  "volume_discount_3_pct",
  "volume_discount_5_pct",
];

export default function WholesalePanel() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [configRows, setConfigRows] = useState<ConfigRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tierDraft, setTierDraft] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [accRes, cfgRes] = await Promise.all([
        fetch("/api/admin/wholesale"),
        fetch("/api/admin/experiencia-config"),
      ]);
      const accData = await accRes.json();
      const cfgData = await cfgRes.json();
      if (!accRes.ok) throw new Error(accData.error || "Error cuentas");
      setAccounts(accData.accounts ?? []);
      if (cfgRes.ok) {
        setConfigRows(cfgData.rows ?? []);
        const draft: Record<string, string> = {};
        for (const row of (cfgData.rows ?? []) as ConfigRow[]) {
          if (TIER_KEYS.includes(row.key as ExperienciaConfigKey)) {
            draft[row.key] = String(row.value_numeric);
          }
        }
        setTierDraft(draft);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al cargar");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function patchAccount(id: number, status: "approved" | "rejected") {
    const res = await fetch("/api/admin/wholesale", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Error");
      return;
    }
    await load();
    if (status === "approved" && data.account?.access_code) {
      alert(`Código de acceso para el cliente: ${data.account.access_code}`);
    }
  }

  async function saveTier(key: ExperienciaConfigKey) {
    const value = Number(tierDraft[key]);
    if (Number.isNaN(value)) return;
    const res = await fetch("/api/admin/experiencia-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value_numeric: value, is_ejemplo: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Error al guardar");
      return;
    }
    await load();
  }

  function tierValue(key: ExperienciaConfigKey): number {
    const row = configRows.find((r) => r.key === key);
    return row?.value_numeric ?? EXPERIENCIA_CONFIG_EJEMPLO[key];
  }

  if (loading) {
    return <p className="text-sm text-theme-muted">Cargando mayorista…</p>;
  }

  return (
    <div className="space-y-8">
      {error && (
        <p className="rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <section>
        <h3 className="font-bebas text-xl text-theme">Cuentas mayoristas</h3>
        <p className="mt-1 text-sm text-theme-muted">
          Aprueba solicitudes; el sistema genera un código de acceso.
        </p>
        <ul className="mt-4 space-y-3">
          {accounts.length === 0 ? (
            <li className="text-sm text-theme-muted">Sin solicitudes.</li>
          ) : (
            accounts.map((a) => (
              <li
                key={a.id}
                className="rounded-lg border border-theme bg-theme-card p-4"
              >
                <p className="font-semibold text-theme">{a.business_name}</p>
                <p className="text-sm text-theme-muted">
                  {a.email}
                  {a.rut ? ` · ${a.rut}` : ""}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wide text-gold">
                  {a.status}
                  {a.access_code && a.status === "approved"
                    ? ` · código ${a.access_code}`
                    : ""}
                </p>
                {a.status === "pending" && (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => patchAccount(a.id, "approved")}
                      className="rounded bg-gold px-3 py-1.5 text-xs font-bold text-black"
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => patchAccount(a.id, "rejected")}
                      className="rounded border border-theme px-3 py-1.5 text-xs text-theme-muted"
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      </section>

      <section>
        <h3 className="font-bebas text-xl text-theme">
          Tramos de descuento (EJEMPLO)
        </h3>
        <p className="mt-1 text-sm text-theme-muted">
          Valores en `experiencia_config`; reemplázalos cuando Ale confirme
          porcentajes reales.
        </p>
        <ul className="mt-4 space-y-3">
          {TIER_KEYS.map((key) => (
            <li
              key={key}
              className="flex flex-wrap items-center gap-3 rounded border border-theme p-3"
            >
              <span className="min-w-[200px] text-sm font-medium text-theme">
                {key.replace(/_/g, " ")}
              </span>
              <input
                type="number"
                value={tierDraft[key] ?? String(tierValue(key))}
                onChange={(e) =>
                  setTierDraft((d) => ({ ...d, [key]: e.target.value }))
                }
                className="w-24 rounded border border-theme bg-theme-input px-2 py-1 text-sm"
              />
              <span className="text-xs text-amber-500">% EJEMPLO</span>
              <button
                type="button"
                onClick={() => saveTier(key)}
                className="rounded bg-gold px-3 py-1 text-xs font-bold text-black"
              >
                Guardar
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}