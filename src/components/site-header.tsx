import { Link } from "@tanstack/react-router";
import { MessageSquareHeart } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 font-bold tracking-tight ${light ? "text-sidebar-foreground" : "text-primary"}`}>
      <span className="grid size-9 place-items-center rounded-lg bg-success text-success-foreground"><MessageSquareHeart className="size-5" /></span>
      OUVIDORIA ESCOLAR
    </span>
  );
}

export function SiteHeader() {
  const link = "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary";
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/"><Logo /></Link>
        <nav className="flex flex-wrap items-center gap-1">
          <Link to="/registrar" className={link} activeProps={{ className: "text-primary" }}>Registrar</Link>
          <Link to="/consulta" className={link} activeProps={{ className: "text-primary" }}>Consultar protocolo</Link>
          <Link to="/login" className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">Área do gestor</Link>
        </nav>
      </div>
    </header>
  );
}
