import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { claimFirstAdmin } from "@/lib/ombudsman.functions";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Acesso do gestor — Ouvidoria Escolar" },
    { name: "description", content: "Acesso restrito à equipe da ouvidoria." },
    { property: "og:title", content: "Acesso do gestor" },
    { property: "og:description", content: "Acesso restrito." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const claim = useServerFn(claimFirstAdmin);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    setBusy(true);
    if (mode === "up") {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) return toast.error("Não foi possível criar o acesso");
      return toast.success("Confira seu e-mail para confirmar o cadastro.");
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setBusy(false); return toast.error("E-mail ou senha inválidos"); }
    try { await claim(); } catch { /* sem efeito */ }
    setBusy(false);
    navigate({ to: "/admin" });
    return undefined;
  }

  return (
    <div className="min-h-screen bg-muted/40">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-14">
        <form onSubmit={submit} className="space-y-4 rounded-2xl border bg-card p-8 shadow-sm">
          <h1 className="text-2xl font-bold">{mode === "in" ? "Entrar na área do gestor" : "Solicitar acesso"}</h1>
          <p className="text-sm text-muted-foreground">Acesso exclusivo da equipe da ouvidoria. Novos acessos precisam ser liberados por um administrador.</p>
          <div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" name="email" type="email" required /></div>
          <div className="space-y-2"><Label htmlFor="password">Senha</Label><Input id="password" name="password" type="password" required minLength={8} /></div>
          <Button type="submit" className="w-full" disabled={busy}>{mode === "in" ? "Entrar" : "Criar acesso"}</Button>
          <button type="button" className="w-full text-sm text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>{mode === "in" ? "Ainda não tem acesso? Cadastre-se" : "Já tenho acesso"}</button>
        </form>
      </main>
    </div>
  );
}
