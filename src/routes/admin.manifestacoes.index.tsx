import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { manifestationsQuery } from "@/lib/admin-data";
import { CATEGORIES, STATUSES, deadlineLabel, fmtDate } from "@/lib/ombudsman";
import { StatusBadge } from "@/components/status-badge";
import { Input } from "@/components/ui/input";

type S = { escola?: string; categoria?: string; situacao?: string; de?: string; ate?: string };
const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/admin/manifestacoes/")({
  validateSearch: (s: Record<string, unknown>): S => {
    const o: S = {};
    for (const k of ["escola", "categoria", "situacao", "de", "ate"] as const) { const v = str(s[k]); if (v) o[k] = v; }
    return o;
  },
  component: Lista,
});

const toneCls = { ok: "text-muted-foreground", warn: "text-chart-4 font-medium", late: "text-destructive font-semibold" };

function Lista() {
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data = [] } = useQuery(manifestationsQuery);
  const set = (k: keyof S, v: string) => navigate({ search: (p) => { const n = { ...p }; if (v) n[k] = v; else delete n[k]; return n; } });
  const rows = data.filter((m) =>
    (!s.escola || m.school.toLowerCase().includes(s.escola.toLowerCase())) && (!s.categoria || m.category === s.categoria) && (!s.situacao || m.status === s.situacao) &&
    (!s.de || m.created_at.slice(0, 10) >= s.de) && (!s.ate || m.created_at.slice(0, 10) <= s.ate));
  const sel = "h-9 rounded-md border bg-background px-2 text-sm";
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Manifestações</h1>
      <div className="grid gap-2 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5">
        <Input aria-label="Escola" placeholder="Escola" value={s.escola ?? ""} onChange={(e) => set("escola", e.target.value)} />
        <select aria-label="Categoria" className={sel} value={s.categoria ?? ""} onChange={(e) => set("categoria", e.target.value)}><option value="">Todas as categorias</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Situação" className={sel} value={s.situacao ?? ""} onChange={(e) => set("situacao", e.target.value)}><option value="">Todas as situações</option>{STATUSES.map((c) => <option key={c}>{c}</option>)}</select>
        <Input aria-label="De" type="date" value={s.de ?? ""} onChange={(e) => set("de", e.target.value)} />
        <Input aria-label="Até" type="date" value={s.ate ?? ""} onChange={(e) => set("ate", e.target.value)} />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground"><tr><th className="p-3">Data</th><th className="p-3">Tipo</th><th className="p-3">Escola</th><th className="p-3">Setor</th><th className="p-3">Prazo</th><th className="p-3">Situação</th></tr></thead>
          <tbody>
            {rows.map((m) => { const d = deadlineLabel(m.due_at, m.status); return (
              <tr key={m.id} className="border-t hover:bg-muted/50">
                <td className="p-3 whitespace-nowrap"><Link to="/admin/manifestacoes/$id" params={{ id: m.id }} className="text-primary underline-offset-2 hover:underline">{fmtDate(m.created_at)}</Link></td>
                <td className="p-3">{m.category}</td><td className="p-3">{m.school}</td><td className="p-3">{m.department}</td>
                <td className={`p-3 whitespace-nowrap ${toneCls[d.tone]}`}>{d.text}</td><td className="p-3"><StatusBadge status={m.status} /></td>
              </tr>); })}
            {rows.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">Nenhuma manifestação encontrada.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
