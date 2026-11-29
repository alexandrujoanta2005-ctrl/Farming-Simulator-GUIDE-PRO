import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LockKeyhole, LogOut, Pencil, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";
import { accountQuery } from "@/lib/queries";
import { accountIdentity } from "@/lib/profile";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/setari/cont")({
  head: () => settingsHead("Contul meu", "Profil, parolă, securitate și deconectare FS GUIDE PRO."),
  loader: ({ context }) => context.queryClient.ensureQueryData(accountQuery()),
  component: AccountSettings,
});

function AccountSettings() {
  const { data: user } = useSuspenseQuery(accountQuery());
  const identity = accountIdentity(user);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const input = "admin-input";

  const signOut = async () => {
    try {
      await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut();
      navigate({ to: "/auth", search: { redirect: "/setari" }, replace: true });
    } catch { toast.error("Deconectarea nu a reușit. Încearcă din nou."); }
  };

  return <SettingsPage title="Contul meu" description="Profil, securitate și sesiunea ta." icon={UserRound}>
    <section className="farm-card p-5 md:p-6">
      <div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-primary" /><div><h2 className="text-xl font-bold">{identity.name}</h2>{identity.email && <p className="break-all text-sm text-muted-foreground">{identity.email}</p>}</div></div>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild variant="outline"><Link to="/profil"><UserRound className="h-4 w-4" />Profilul meu</Link></Button>
        <Button asChild variant="outline"><Link to="/profil"><Pencil className="h-4 w-4" />Editare profil</Link></Button>
      </div>
    </section>

    {identity.guest ? <section className="farm-card p-5 md:p-6"><h2 className="text-xl font-bold">Cont oaspete</h2><p className="mt-2 text-muted-foreground">Conectează-te pentru profil persistent și schimbarea parolei.</p><Button className="mt-4" onClick={signOut}>Conectează-te la cont</Button></section> :
      <form className="farm-card space-y-4 p-5 md:p-6" onSubmit={async (event) => {
        event.preventDefault();
        if (password !== confirmation) { toast.error("Parolele nu coincid."); return; }
        setBusy(true);
        try {
          const { error } = await supabase.auth.updateUser({ password });
          if (error) throw error;
          setPassword(""); setConfirmation(""); toast.success("Parola a fost actualizată");
        } catch (error) { toast.error(error instanceof Error ? error.message : "Parola nu s-a putut actualiza."); }
        finally { setBusy(false); }
      }}>
        <div><h2 className="flex items-center gap-2 text-xl font-bold"><LockKeyhole className="h-5 w-5 text-primary" />Schimbare parolă</h2><p className="mt-1 text-sm text-muted-foreground">Securitatea contului folosește autentificarea existentă.</p></div>
        <label className="block space-y-1"><span>Parolă nouă</span><input aria-label="Parolă nouă" autoComplete="new-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className={input} /></label>
        <label className="block space-y-1"><span>Confirmă parola</span><input aria-label="Confirmă parola" autoComplete="new-password" type="password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className={input} /></label>
        <Button type="submit" disabled={busy}>{busy ? "Se actualizează…" : "Actualizează parola"}</Button>
      </form>}

    {!identity.guest && <section className="farm-card p-5 md:p-6"><h2 className="text-xl font-bold">Deconectare</h2><p className="mt-1 text-sm text-muted-foreground">Închide sesiunea pe acest dispozitiv.</p><Button variant="outline" className="mt-4" onClick={signOut}><LogOut className="h-4 w-4" />Deconectare</Button></section>}
  </SettingsPage>;
}
