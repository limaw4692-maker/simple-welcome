import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { DEPARTMENTS, STATUSES, deadlineLabel, fmtDate, type Attachment } from "@/lib/ombudsman";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin/manifestacoes/$id")({ component: Detalhe });

function Detalhe() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["manifestation", id], queryFn: async () => {
    const [m, e] = await Promise.all([
      supabase.from("manifestations").select("*").eq("id", id).maybeSingle(),
      supabase.from("manifestation_events").select("*").eq("manifestation_id", id).order("created_at"),
    ]);
    if (m.error) throw m.error;
    return { m: m.data, events: e.data ?? [] };
  } });
  const [status, setStatus] = useState("");
  const [dept, setDept] = useState("");
  const [msg, setMsg] = useState("");
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);
  if (q.isLoading) return <p className="text-muted-foreground">Carregando...</p>;
  const m = q.data?.m;
  if (!m) return <p>Manifestação não encontrada. <Link to="/admin/manifestacoes" className="text-primary">Voltar</Link></p>;
  const files = (Array.isArray(m.attachments) ? m.attachments : []) as unknown as Attachment[];
  const open = async (path: string) => {
    const { data } = await supabase.storage.from("manifestation-files").createSignedUrl(path, 120);
    if (data) window.open(data.signedUrl, "_blank"); else toast.error("Não foi possível abrir o anexo");
  };
  const save = async () => {
    if (!msg.trim()) { toast.error("Escreva a resposta ou o encaminhamento"); return; }
    setBusy(true);
    const { error } = await supabase.rpc("respond_manifestation", { p_id: id, p_status: status || m.status, p_department: dept || m.department, p_message: msg, p_internal: internal });
    setBusy(false);
    if (error) { toast.error("Não foi possível salvar"); return; }
    toast.success("Movimentação registrada"); setMsg("");
    qc.invalidateQueries({ queryKey: ["manifestation", id] }); qc.invalidateQueries({ queryKey: ["manifestations"] });
  };
  const sel = "h-9 w-full rounded-md border bg-background px-2 text-sm";
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <Link to="/admin/manifestacoes" className="text-sm text-primary">← Manifestações</Link>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-xl font-bold">{m.category} · {m.school}</h1><StatusBadge status={m.status} /></div>
          <p className="mt-1 font-mono text-xs text-muted-foreground break-all">{m.protocol}</p>
          <p className="mt-1 text-sm text-muted-foreground">Recebida em {fmtDate(m.created_at)} · {deadlineLabel(m.due_at, m.status).text} · Setor: {m.department}</p>
          <p className="mt-4 whitespace-pre-wrap">{m.description}</p>
          <p className="mt-4 text-sm"><b>Autor:</b> {m.anonymous ? "Anônimo" : `${m.contact_name} (${m.contact_email})`}</p>
          {files.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{files.map((f) => <Button key={f.path} size="sm" variant="outline" onClick={() => open(f.path)}>{f.name}</Button>)}</div>}
        </div>
        <div className="rounded-xl border bg-card p-5"><h2 className="mb-3 font-semibold">Histórico de movimentações</h2>
          <ol className="space-y-3">{q.data?.events.map((e) => (
            <li key={e.id} className="border-l-2 border-primary/30 pl-4"><div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{fmtDate(e.created_at)} · {e.department} <StatusBadge status={e.status} />{e.internal && <span className="font-semibold">Interno</span>}</div><p className="text-sm whitespace-pre-wrap">{e.message}</p></li>
          ))}</ol></div>
      </div>
      <div className="h-fit space-y-3 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Responder / encaminhar</h2>
        <Label>Situação</Label><select aria-label="Nova situação" className={sel} value={status || m.status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        <Label>Setor responsável</Label><select aria-label="Setor responsável" className={sel} value={dept || m.department} onChange={(e) => setDept(e.target.value)}>{[...new Set([m.department, ...DEPARTMENTS])].map((s) => <option key={s}>{s}</option>)}</select>
        <Label htmlFor="msg">Mensagem</Label><Textarea id="msg" rows={5} value={msg} onChange={(e) => setMsg(e.target.value)} />
        <div className="flex items-center gap-2"><Switch id="int" checked={internal} onCheckedChange={setInternal} /><Label htmlFor="int">Nota interna (não aparece na consulta)</Label></div>
        <Button className="w-full" disabled={busy} onClick={save}>Registrar movimentação</Button>
      </div>
    </div>
  );
}
