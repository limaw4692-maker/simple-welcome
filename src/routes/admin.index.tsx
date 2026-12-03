import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AlertTriangle, CheckCheck, Clock, Inbox, MessageCircle, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { manifestationsQuery } from "@/lib/admin-data";
import { deadlineLabel, fmtDate } from "@/lib/ombudsman";
import { StatusBadge } from "@/components/status-badge";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function Dashboard() {
  const qc = useQueryClient();
  const { data = [] } = useQuery(manifestationsQuery);
  useEffect(() => {
    const ch = supabase.channel("m-live").on("postgres_changes", { event: "*", schema: "public", table: "manifestations" }, () => qc.invalidateQueries({ queryKey: ["manifestations"] })).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);
  const c = (s: string) => data.filter((m) => m.status === s).length;
  const late = data.filter((m) => deadlineLabel(m.due_at, m.status).tone === "late");
  const cards = [
    { t: "Total", v: data.length, i: Inbox }, { t: "Pendentes", v: c("Pendente"), i: Clock }, { t: "Em análise", v: c("Em análise"), i: Search },
    { t: "Respondidas", v: c("Respondida"), i: MessageCircle }, { t: "Concluídas", v: c("Concluída"), i: CheckCheck }, { t: "Atrasadas", v: late.length, i: AlertTriangle },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {cards.map(({ t, v, i: I }) => <div key={t} className="rounded-xl border bg-card p-4"><I className="size-5 text-primary" /><p className="mt-2 text-3xl font-bold">{v}</p><p className="text-sm text-muted-foreground">{t}</p></div>)}
      </div>
      <div className="rounded-xl border bg-card">
        <h2 className="border-b p-4 font-semibold">Mais recentes</h2>
        {data.length === 0 && <p className="p-4 text-sm text-muted-foreground">Nenhuma manifestação recebida ainda.</p>}
        {data.slice(0, 8).map((m) => (
          <Link key={m.id} to="/admin/manifestacoes/$id" params={{ id: m.id }} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-b p-4 last:border-0 hover:bg-muted/50">
            <div className="min-w-0"><p className="truncate font-medium">{m.category} · {m.school}</p><p className="text-xs text-muted-foreground">{fmtDate(m.created_at)} · {deadlineLabel(m.due_at, m.status).text}</p></div>
            <StatusBadge status={m.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
