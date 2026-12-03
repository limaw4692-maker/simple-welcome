import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Copy, Paperclip } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/ombudsman";
import { uploadAttachments } from "@/lib/ombudsman.functions";

export const Route = createFileRoute("/registrar")({
  head: () => ({ meta: [
    { title: "Registrar manifestação — Ouvidoria Escolar" },
    { name: "description", content: "Envie sua manifestação, com ou sem identificação, e receba um protocolo." },
    { property: "og:title", content: "Registrar manifestação" },
    { property: "og:description", content: "Envie sua manifestação à Ouvidoria Escolar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Registrar,
});

function Registrar() {
  const upload = useServerFn(uploadAttachments);
  const [category, setCategory] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [protocol, setProtocol] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!category) return toast.error("Escolha o tipo de manifestação");
    const description = String(f.get("description") ?? "");
    if (description.trim().length < 20) return toast.error("Descreva com pelo menos 20 caracteres");
    setBusy(true);
    const { data, error } = await supabase.rpc("submit_manifestation", {
      p_category: category, p_school: String(f.get("school") ?? ""), p_description: description, p_anonymous: anonymous,
      ...(anonymous ? {} : { p_name: String(f.get("name") ?? ""), p_email: String(f.get("email") ?? "") }),
    });
    if (error || !data) { setBusy(false); return toast.error(error?.message.includes("e-mail") ? "Informe nome e e-mail válidos" : "Verifique os campos e tente novamente"); }
    const res = data as { id: string; protocol: string };
    if (files.length) {
      const fd = new FormData();
      fd.append("id", res.id); fd.append("protocol", res.protocol);
      files.forEach((x) => fd.append("files", x));
      try { await upload({ data: fd }); } catch (err) { toast.error(err instanceof Error ? err.message : "Falha ao enviar anexos"); }
    }
    setBusy(false);
    setProtocol(res.protocol);
    return undefined;
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-10">
        {protocol ? (
          <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
            <CheckCircle2 className="mx-auto size-14 text-success" />
            <h1 className="mt-4 text-2xl font-bold">Manifestação registrada!</h1>
            <p className="mt-2 text-muted-foreground">Guarde este protocolo. Ele é a única forma de acompanhar o atendimento.</p>
            <div className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-accent p-4 font-mono text-sm font-semibold break-all text-accent-foreground" data-testid="protocol">{protocol}</div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => { navigator.clipboard.writeText(protocol); toast.success("Protocolo copiado"); }}><Copy /> Copiar</Button>
              <Button asChild><Link to="/consulta" search={{ protocolo: protocol }}>Acompanhar</Link></Button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
            <div><h1 className="text-2xl font-bold">Registrar manifestação</h1><p className="text-sm text-muted-foreground">Campos marcados com * são obrigatórios.</p></div>
            <div className="space-y-2"><Label>Tipo de manifestação *</Label>
              <Select value={category} onValueChange={setCategory}><SelectTrigger aria-label="Tipo de manifestação"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="school">Escola *</Label><Input id="school" name="school" required minLength={2} maxLength={150} placeholder="Nome da unidade escolar" /></div>
            <div className="space-y-2"><Label htmlFor="description">Descrição detalhada *</Label><Textarea id="description" name="description" required minLength={20} maxLength={10000} rows={7} placeholder="Conte o que aconteceu, quando, onde e quem estava envolvido." /></div>
            <div className="space-y-2"><Label htmlFor="files">Anexos (imagens ou documentos, até 5 arquivos de 10 MB)</Label>
              <label htmlFor="files" className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground"><Paperclip className="size-4" />{files.length ? files.map((f) => f.name).join(", ") : "Selecionar arquivos"}</label>
              <input id="files" type="file" multiple className="sr-only" accept="image/*,.pdf,.doc,.docx,.txt" onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, 5))} /></div>
            <div className="flex items-center justify-between rounded-lg bg-accent p-4"><div><Label htmlFor="anon">Enviar anonimamente</Label><p className="text-xs text-muted-foreground">Nenhum dado pessoal será guardado.</p></div><Switch id="anon" checked={anonymous} onCheckedChange={setAnonymous} /></div>
            {!anonymous && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="name">Nome *</Label><Input id="name" name="name" required maxLength={150} /></div>
                <div className="space-y-2"><Label htmlFor="email">E-mail *</Label><Input id="email" name="email" type="email" required maxLength={255} /></div>
              </div>
            )}
            <Button type="submit" disabled={busy} className="w-full" size="lg">{busy ? "Enviando..." : "Enviar manifestação"}</Button>
          </form>
        )}
      </main>
    </div>
  );
}
