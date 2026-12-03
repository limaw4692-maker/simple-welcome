import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { BarChart3, Inbox, LayoutDashboard, LogOut, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useStaff } from "@/lib/use-staff";
import { Logo } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Painel — Ouvidoria Escolar" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { loading, user, isStaff } = useStaff();
  const navigate = useNavigate();
  if (loading) return <div className="grid min-h-screen place-items-center text-muted-foreground">Carregando...</div>;
  if (!user) { navigate({ to: "/login" }); return null; }
  const out = async () => { await supabase.auth.signOut(); navigate({ to: "/login" }); };
  if (!isStaff) return (
    <div className="grid min-h-screen place-items-center px-4 text-center"><div><ShieldAlert className="mx-auto size-12 text-destructive" /><h1 className="mt-3 text-xl font-bold">Acesso aguardando liberação</h1><p className="mt-1 text-muted-foreground">Peça a um administrador para liberar o e-mail {user.email}.</p><Button className="mt-4" variant="outline" onClick={out}>Sair</Button></div></div>
  );
  const item = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-sidebar-accent";
  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex flex-col gap-1 bg-sidebar p-4 text-sidebar-foreground md:min-h-screen">
        <div className="mb-6 px-1 text-sm"><Logo light /></div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          <Link to="/admin" activeOptions={{ exact: true }} className={item} activeProps={{ className: "bg-sidebar-accent" }}><LayoutDashboard className="size-4" />Dashboard</Link>
          <Link to="/admin/manifestacoes" className={item} activeProps={{ className: "bg-sidebar-accent" }}><Inbox className="size-4" />Manifestações</Link>
          <Link to="/admin/relatorios" className={item} activeProps={{ className: "bg-sidebar-accent" }}><BarChart3 className="size-4" />Relatórios</Link>
        </nav>
        <div className="mt-auto hidden pt-6 text-xs opacity-80 md:block">{user.email}</div>
        <button onClick={out} className={item}><LogOut className="size-4" />Sair</button>
      </aside>
      <main className="min-w-0 bg-muted/40 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
