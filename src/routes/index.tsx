import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Lock, Search, ShieldCheck, Bell, Clock, MessageSquareWarning, ThumbsUp, Lightbulb, HelpCircle, AlertTriangle } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Ouvidoria Escolar — sua voz na escola" },
    { name: "description", content: "Registre reclamações, denúncias, sugestões, elogios e solicitações com sigilo e acompanhe pelo protocolo." },
    { property: "og:title", content: "Ouvidoria Escolar" },
    { property: "og:description", content: "Canal seguro e sigiloso para a comunidade escolar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const types = [
  { icon: MessageSquareWarning, t: "Reclamação" }, { icon: AlertTriangle, t: "Denúncia" },
  { icon: Lightbulb, t: "Sugestão" }, { icon: ThumbsUp, t: "Elogio" }, { icon: HelpCircle, t: "Solicitação" },
];
const feats = [
  { icon: Lock, t: "Envio anônimo", d: "Você escolhe se quer se identificar. Dados pessoais protegidos conforme a LGPD." },
  { icon: FileText, t: "Protocolo único", d: "Cada manifestação recebe um código exclusivo para acompanhamento." },
  { icon: Bell, t: "Avisos de andamento", d: "A página de consulta avisa assim que a situação muda." },
  { icon: Clock, t: "Prazo de atendimento", d: "Resposta prevista em até 30 dias, com prazos acompanhados pela gestão." },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-background/15 px-3 py-1 text-sm"><ShieldCheck className="size-4" /> Canal oficial, seguro e sigiloso</p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">Sua voz ajuda a construir uma escola melhor.</h1>
          <p className="mt-5 max-w-2xl text-lg opacity-90">Alunos, pais, responsáveis, professores e funcionários podem registrar manifestações e acompanhar cada etapa do atendimento.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/registrar" className="rounded-lg bg-success px-6 py-3 font-semibold text-success-foreground shadow-lg">Registrar manifestação</Link>
            <Link to="/consulta" className="inline-flex items-center gap-2 rounded-lg bg-background px-6 py-3 font-semibold text-primary"><Search className="size-4" /> Consultar protocolo</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold">O que você pode registrar</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
          {types.map(({ icon: I, t }) => (
            <div key={t} className="rounded-xl border bg-card p-5 text-center"><I className="mx-auto size-8 text-primary" /><p className="mt-3 font-semibold">{t}</p></div>
          ))}
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {feats.map(({ icon: I, t, d }) => (
            <div key={t}><span className="grid size-11 place-items-center rounded-lg bg-accent text-accent-foreground"><I className="size-5" /></span><h3 className="mt-3 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
          ))}
        </div>
      </section>
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">Ouvidoria Escolar · Informações tratadas com sigilo conforme a LGPD</footer>
    </div>
  );
}
