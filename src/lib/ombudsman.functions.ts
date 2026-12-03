import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const MAX = 10 * 1024 * 1024;

export const uploadAttachments = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("Dados inválidos");
    const files = d.getAll("files").filter((f): f is File => f instanceof File);
    const base = z.object({ id: z.string().uuid(), protocol: z.string().min(10).max(40) }).parse({ id: d.get("id"), protocol: d.get("protocol") });
    if (files.length === 0 || files.length > 5) throw new Error("Envie de 1 a 5 arquivos");
    for (const f of files) {
      if (f.size > MAX) throw new Error(`${f.name} excede 10 MB`);
      if (!/^(image\/|application\/pdf|application\/msword|application\/vnd\.openxmlformats|text\/plain)/.test(f.type)) throw new Error(`Tipo não permitido: ${f.name}`);
    }
    return { ...base, files };
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: m } = await supabaseAdmin.from("manifestations").select("id,protocol,created_at,attachments").eq("id", data.id).maybeSingle();
    if (!m || m.protocol !== data.protocol) throw new Error("Manifestação não encontrada");
    if (Date.now() - new Date(m.created_at).getTime() > 30 * 60000 || (Array.isArray(m.attachments) && m.attachments.length > 0)) throw new Error("Prazo para anexos encerrado");
    const saved: { path: string; name: string; size: number; type: string }[] = [];
    for (const f of data.files) {
      const path = `${m.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]/g, "_")}`;
      const { error } = await supabaseAdmin.storage.from("manifestation-files").upload(path, f, { contentType: f.type });
      if (error) { console.error(error); throw new Error("Falha ao salvar anexo"); }
      saved.push({ path, name: f.name, size: f.size, type: f.type });
    }
    await supabaseAdmin.from("manifestations").update({ attachments: saved }).eq("id", m.id);
    return { count: saved.length };
  });

/** The first account to sign in becomes administrator while no manager exists. */
export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count } = await supabaseAdmin.from("user_roles").select("id", { count: "exact", head: true });
    if ((count ?? 0) > 0) return { granted: false };
    const { error } = await supabaseAdmin.from("user_roles").insert({ user_id: context.userId, role: "admin" });
    return { granted: !error };
  });
