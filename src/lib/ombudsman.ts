export const CATEGORIES = ["Reclamação", "Denúncia", "Sugestão", "Elogio", "Solicitação"] as const;
export const STATUSES = ["Pendente", "Em análise", "Respondida", "Concluída"] as const;
export const DEPARTMENTS = ["Ouvidoria", "Direção escolar", "Coordenação pedagógica", "Secretaria escolar", "Recursos humanos", "Infraestrutura", "Conselho tutelar"];

export type Attachment = { path: string; name: string; size: number; type: string };

/** Days left until the deadline; negative when overdue. */
export function daysLeft(dueAt: string, now = new Date()): number {
  return Math.ceil((new Date(dueAt).getTime() - now.getTime()) / 86400000);
}

export function deadlineLabel(dueAt: string, status: string, now = new Date()) {
  if (status === "Respondida" || status === "Concluída") return { text: "Atendida", tone: "ok" as const };
  const d = daysLeft(dueAt, now);
  if (d < 0) return { text: `Atrasada ${-d} dia(s)`, tone: "late" as const };
  if (d <= 5) return { text: `Vence em ${d} dia(s)`, tone: "warn" as const };
  return { text: `${d} dias restantes`, tone: "ok" as const };
}

export const fmtDate = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
