import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fmtDate } from "@/lib/ombudsman";

type Tracked = { protocol: string; category: string; school: string; status: string; department: string; created_at: string; updated_at: string; due_at: string; events: { id: string; status: string; message: string; department: string; created_at: string }[] };

export const Route = createFileRoute("/consulta")({
  validateSearch: (s: Record<string, unknown>): { protocolo?: string } => (typeof s["protocolo"] === "string" ? { protocolo: s["protocolo"] } : {}),
  head: () => ({ meta: [
    { title: "Consultar protocolo — Ouvidoria Escolar" },
    { name: "description", content: "Acompanhe o andamento da sua manifestação pelo número do protocolo." },
    { property: "og:title", content: "Consultar protocolo" },
    { property: "og:description", content: "Acompanhe sua manifestação." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Consulta,
});

function Consulta() {
  const { protocolo } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [value, setValue] = useState(protocolo ?? "");
  const q = useQuery({
    queryKey: ["track", protocolo],
    enabled: !!protocolo,
    refetchInterval: 20000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("track_manifestation", { p_protocol: protocolo ?? "" });
      if (error) throw error;
      return (data as Tracked | null) ?? null;
    },
  });
  const last = useRef<string | null>(null);
  useEffect(() => {
    const s = q.data?.status;
    if (s && last.current && last.current !== s) toast.success(`Situação atualizada: ${s}`);
    if (s) last.current = s;
  }, [q.data?.status]);

  return (
    <div className="min-h-screen bg-muted/40">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-bold">Consultar protocolo</h1>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); last.current = null; navigate({ search: { protocolo: value.trim().toUpperCase() } }); }}>
          <Input aria-label="Número do protocolo" value={value} onChange={(e) => setValue(e.target.value)} placeholder="OE-..." className="font-mono" />
          <Button type="submit"><Search /> Consultar</Button>
        </form>
        {protocolo && q.isLoading && <p className="mt-6 text-muted-foreground">Buscando...</p>}
        {protocolo && !q.isLoading && !q.data && <p className="mt-6 rounded-lg border bg-card p-5">Protocolo não encontrado. Confira se digitou o código completo.</p>}
        {q.data && (
          <div className="mt-6 space-y-6 rounded-2xl border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-mono text-sm break-all">{q.data.protocol}</p><StatusBadge status={q.data.status} /></div>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Tipo</dt><dd className="font-medium">{q.data.category}</dd></div>
              <div><dt className="text-muted-foreground">Escola</dt><dd className="font-medium">{q.data.school}</dd></div>
              <div><dt className="text-muted-foreground">Setor responsável</dt><dd className="font-medium">{q.data.department}</dd></div>
              <div><dt className="text-muted-foreground">Prazo previsto</dt><dd className="font-medium">{fmtDate(q.data.due_at)}</dd></div>
            </dl>
            <div><h2 className="mb-3 font-semibold">Histórico</h2>
              <ol className="space-y-4 border-l-2 border-primary/30 pl-5">
                {q.data.events.map((ev) => (
                  <li key={ev.id} className="relative"><span className="absolute -left-[27px] top-1 size-3 rounded-full bg-primary" />
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{fmtDate(ev.created_at)} · {ev.department} <StatusBadge status={ev.status} /></div>
                    <p className="mt-1 text-sm whitespace-pre-wrap">{ev.message}</p></li>
                ))}
              </ol></div>
            <p className="text-xs text-muted-foreground">Esta página verifica atualizações automaticamente.</p>
          </div>
        )}
      </main>
    </div>
  );
}
