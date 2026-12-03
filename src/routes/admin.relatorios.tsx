import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { manifestationsQuery } from "@/lib/admin-data";
import { fmtDate } from "@/lib/ombudsman";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/admin/relatorios")({ component: Relatorios });

const group = (xs: string[]) => Object.entries(xs.reduce<Record<string, number>>((a, k) => ({ ...a, [k]: (a[k] ?? 0) + 1 }), {})).map(([name, total]) => ({ name, total }));
const colors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Relatorios() {
  const { data = [] } = useQuery(manifestationsQuery);
  const [de, setDe] = useState(""); const [ate, setAte] = useState("");
  const rows = data.filter((m) => (!de || m.created_at.slice(0, 10) >= de) && (!ate || m.created_at.slice(0, 10) <= ate));
  const byCat = group(rows.map((m) => m.category)), bySchool = group(rows.map((m) => m.school)), byMonth = group(rows.map((m) => m.created_at.slice(0, 7))).sort((a, b) => a.name.localeCompare(b.name));
  const table = rows.map((m) => ({ Protocolo: m.protocol, Data: fmtDate(m.created_at), Tipo: m.category, Escola: m.school, Situação: m.status, Setor: m.department }));
  const excel = async () => {
    const XLSX = await import("xlsx");
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(table), "Manifestações");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(byCat), "Por categoria");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(bySchool), "Por escola");
    XLSX.writeFile(wb, "relatorio-ouvidoria.xlsx");
  };
  const pdf = async () => {
    const { jsPDF } = await import("jspdf"); const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF({ orientation: "landscape" });
    doc.text(`Ouvidoria Escolar — Relatório ${de || "início"} a ${ate || "hoje"} (${rows.length})`, 14, 14);
    autoTable(doc, { startY: 20, head: [["Categoria", "Total"]], body: byCat.map((r) => [r.name, r.total]) });
    autoTable(doc, { head: [["Escola", "Total"]], body: bySchool.map((r) => [r.name, r.total]) });
    autoTable(doc, { head: [Object.keys(table[0] ?? { Protocolo: "" })], body: table.map((r) => Object.values(r)) });
    doc.save("relatorio-ouvidoria.pdf");
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3"><h1 className="text-2xl font-bold">Relatórios</h1>
        <div className="flex flex-wrap items-center gap-2"><Input aria-label="De" type="date" value={de} onChange={(e) => setDe(e.target.value)} className="w-40" /><Input aria-label="Até" type="date" value={ate} onChange={(e) => setAte(e.target.value)} className="w-40" />
          <Button variant="outline" onClick={pdf}>Exportar PDF</Button><Button onClick={excel}>Exportar Excel</Button></div></div>
      <p className="text-sm text-muted-foreground">{rows.length} manifestação(ões) no período.</p>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-4"><h2 className="mb-2 font-semibold">Por período (mês)</h2><ResponsiveContainer height={260}><BarChart data={byMonth}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="total" fill="var(--chart-1)" /></BarChart></ResponsiveContainer></div>
        <div className="rounded-xl border bg-card p-4"><h2 className="mb-2 font-semibold">Por categoria</h2><ResponsiveContainer height={260}><PieChart><Pie data={byCat} dataKey="total" nameKey="name" label>{byCat.map((_, i) => <Cell key={i} fill={colors[i % 5]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
        <div className="rounded-xl border bg-card p-4 lg:col-span-2"><h2 className="mb-2 font-semibold">Por unidade escolar</h2><ResponsiveContainer height={280}><BarChart data={bySchool}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="total" fill="var(--chart-2)" /></BarChart></ResponsiveContainer></div>
      </div>
    </div>
  );
}
