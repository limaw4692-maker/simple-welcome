const tone: Record<string, string> = {
  Pendente: "bg-secondary text-secondary-foreground",
  "Em análise": "bg-primary/15 text-primary",
  Respondida: "bg-accent text-accent-foreground",
  Concluída: "bg-success text-success-foreground",
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone[status] ?? ""}`}>{status}</span>;
}
