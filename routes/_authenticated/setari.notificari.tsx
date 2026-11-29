import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { PreferenceRow, SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";
import { updateNotificationPreferences, usePreferences } from "@/lib/preferences";

export const Route = createFileRoute("/_authenticated/setari/notificari")({
  head: () => settingsHead("Notificări", "Preferințe pentru ghiduri, utilaje, mesaje și actualizări FS GUIDE PRO."),
  component: NotificationSettings,
});

function NotificationSettings() {
  const preferences = usePreferences().notifications;
  const save = (patch: Parameters<typeof updateNotificationPreferences>[0]) => {
    try { updateNotificationPreferences(patch); } catch { toast.error("Preferința de notificare nu a putut fi salvată."); }
  };
  return <SettingsPage title="Notificări" description="Alegi ce apare în centrul de notificări și în badge-uri." icon={Bell}>
    <section className="farm-card p-5 md:p-6">
      <PreferenceRow title="Activează notificările" description="Oprește sau pornește toate preferințele de mai jos"><Switch aria-label="Activează notificările" checked={preferences.enabled} onCheckedChange={(enabled) => save({ enabled })} /></PreferenceRow>
    </section>
    <section className="farm-card p-5 md:p-6">
      <PreferenceRow title="Ghiduri noi" description="Noutăți despre ghiduri și tutoriale"><Switch aria-label="Notificări despre ghiduri noi" disabled={!preferences.enabled} checked={preferences.guides} onCheckedChange={(guides) => save({ guides })} /></PreferenceRow>
      <PreferenceRow title="Utilaje noi" description="Tractoare, combine, remorci și alte utilaje"><Switch aria-label="Notificări despre utilaje noi" disabled={!preferences.enabled} checked={preferences.machines} onCheckedChange={(machines) => save({ machines })} /></PreferenceRow>
      <PreferenceRow title="Mesaje" description="Mesaje de la administrator și conversații private"><Switch aria-label="Notificări despre mesaje" disabled={!preferences.enabled} checked={preferences.messages} onCheckedChange={(messages) => save({ messages })} /></PreferenceRow>
      <PreferenceRow title="Actualizări" description="Anunțuri generale și îmbunătățiri ale aplicației"><Switch aria-label="Notificări despre actualizări" disabled={!preferences.enabled} checked={preferences.updates} onCheckedChange={(updates) => save({ updates })} /></PreferenceRow>
    </section>
    <p className="farm-card p-4 text-sm text-muted-foreground">Preferințele sunt salvate pe acest dispozitiv și controlează notificările din aplicație; nu activează notificări push din sistemul telefonului.</p>
  </SettingsPage>;
}
