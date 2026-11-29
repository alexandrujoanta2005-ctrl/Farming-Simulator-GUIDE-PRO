import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Download, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AccountAvatar } from "@/components/AccountAvatar";
import { accountQuery, isAdminQuery } from "@/lib/queries";
import { accountIdentity, accountRole } from "@/lib/profile";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [
    { title: "Profilul meu – FS GUIDE PRO" },
    { name: "description", content: "Profilul personal din Farming Simulator GUIDE PRO." },
    { property: "og:title", content: "Profilul meu – FS GUIDE PRO" },
    { property: "og:description", content: "Contul personal Farming Simulator GUIDE PRO." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery()),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: user } = useSuspenseQuery(accountQuery());
  const isAdmin = useQuery(isAdminQuery()).data === true;
  const identity = accountIdentity(user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState(identity.name);
  const [photo, setPhoto] = useState(identity.photo);
  const [busy, setBusy] = useState(false);
  const input = "w-full rounded-md border border-input bg-card px-3 py-2 text-base outline-none focus:border-primary";

  return <section className="farm-card mx-auto max-w-2xl space-y-6 p-5 md:p-8">
    <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Cont personal</p><h1 className="mt-1 text-3xl font-bold">Profilul meu</h1></div>
    <div className="flex items-center gap-4">
      <AccountAvatar identity={identity} large />
      <div className="min-w-0">
        <p className="break-words text-xl font-semibold">{identity.name}</p>
        {identity.email && <p className="break-all text-sm text-muted-foreground">{identity.email}</p>}
        <p className="text-sm font-bold text-primary">{accountRole(isAdmin, identity.guest)}</p>
      </div>
    </div>
    {identity.guest ? <Button onClick={async () => {
      await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut();
      navigate({ to: "/auth", search: { redirect: "/profil" }, replace: true });
    }}>Conectează-te la cont</Button> :
      <form className="space-y-4" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const { data, error } = await supabase.auth.updateUser({ data: { full_name: name.trim(), avatar_url: photo.trim(), picture: photo.trim() } });
          if (error) throw error;
          qc.setQueryData(accountQuery().queryKey, data.user);
          toast.success("Profil salvat");
        } catch (error) { toast.error(error instanceof Error ? error.message : "Profilul nu s-a putut salva."); }
        finally { setBusy(false); }
      }}>
        <label className="block space-y-1"><span>Nume</span><input aria-label="Nume" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className={input} /></label>
        <label className="block space-y-1"><span>Adresa fotografiei de profil</span><input aria-label="Adresa fotografiei de profil" type="url" value={photo} onChange={(e) => setPhoto(e.target.value)} className={input} /></label>
        <Button type="submit" disabled={busy}><Save className="h-4 w-4" />{busy ? "Se salvează…" : "Salvează profilul"}</Button>
      </form>}
    <div className="border-t border-border pt-6">
      <h2 className="text-xl font-bold">Aplicația pe telefon</h2>
      <p className="mt-1 text-sm text-muted-foreground">Găsești în Setări profilul descărcabil pentru iPhone și pașii de instalare.</p>
      <Button asChild variant="outline" className="mt-4"><Link to="/setari/descarca"><Download className="h-4 w-4" />Descarcă profilul iPhone</Link></Button>
    </div>
  </section>;
}