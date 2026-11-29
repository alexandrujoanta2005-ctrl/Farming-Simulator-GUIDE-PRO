import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpCircle, MessageSquarePlus, MessagesSquare, Send } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { SettingsPage } from "@/components/settings/SettingsLayout";
import { settingsHead } from "@/components/settings/settings-head";

export const Route = createFileRoute("/_authenticated/setari/ajutor")({
  head: () => settingsHead("Ajutor și suport", "Contact, întrebări frecvente, raportare probleme și FS CHAT."),
  component: HelpSettings,
});

function HelpSettings() {
  return <SettingsPage title="Ajutor și suport" description="Găsește rapid un răspuns sau trimite o problemă privată." icon={HelpCircle}>
    <section className="farm-card p-5 md:p-6">
      <h2 className="text-xl font-bold">Contact și feedback</h2><p className="mt-1 text-sm text-muted-foreground">Sugestiile și problemele ajung privat la administratorul principal.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button asChild><Link to="/feedback" search={{ kind: "altele" }}><Send className="h-4 w-4" />Contact</Link></Button>
        <Button asChild variant="outline"><Link to="/feedback" search={{ kind: "problema" }}><MessageSquarePlus className="h-4 w-4" />Raportează o problemă</Link></Button>
        <Button asChild variant="outline"><Link to="/feedback" search={{ kind: "sugestie" }}>Feedback</Link></Button>
        <Button asChild variant="outline"><Link to="/chat"><MessagesSquare className="h-4 w-4" />FS CHAT</Link></Button>
      </div>
    </section>
    <section className="farm-card p-5 md:p-6">
      <h2 className="text-xl font-bold">Întrebări frecvente</h2>
      <Accordion type="single" collapsible className="mt-2">
        <AccordionItem value="garaj"><AccordionTrigger>Unde se salvează Garajul meu FS26?</AccordionTrigger><AccordionContent className="text-muted-foreground">Utilajele și datele fermei importate rămân pe dispozitivul folosit. Poți importa fișiere XML sau ZIP din pagina Garajul meu.</AccordionContent></AccordionItem>
        <AccordionItem value="cont"><AccordionTrigger>Pot folosi aplicația fără cont?</AccordionTrigger><AccordionContent className="text-muted-foreground">Da. Modul oaspete permite citirea ghidurilor; pentru mesaje private și alte funcții personale este necesar un cont.</AccordionContent></AccordionItem>
        <AccordionItem value="feedback"><AccordionTrigger>Cine vede problema sau sugestia trimisă?</AccordionTrigger><AccordionContent className="text-muted-foreground">Doar administratorul principal poate citi mesajele private din formularul de feedback.</AccordionContent></AccordionItem>
        <AccordionItem value="instalare"><AccordionTrigger>Cum instalez FS GUIDE PRO pe telefon?</AccordionTrigger><AccordionContent className="text-muted-foreground">Deschide pagina Descarcă din Setări. Pentru iPhone ai instalare prin Safari sau profil WebClip; pentru Android folosești instalarea din browser.</AccordionContent></AccordionItem>
      </Accordion>
    </section>
  </SettingsPage>;
}
