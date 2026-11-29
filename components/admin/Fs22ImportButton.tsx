import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isAdminQuery } from "@/lib/queries";
import { importFs22Catalog } from "@/lib/fs22-import.functions";

export function Fs22ImportButton() {
  const isAdmin = useQuery(isAdminQuery()).data === true;
  const runImport = useServerFn(importFs22Catalog);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  if (!isAdmin) return null;

  return <Button type="button" variant="outline" disabled={busy} onClick={async () => {
    setBusy(true);
    try {
      const result = await runImport();
      toast.success(result.inserted ? `${result.inserted} de intrări FS22 importate.` : "Catalogul FS22 este deja complet.");
      await qc.invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Importul FS22 a eșuat.");
    } finally {
      setBusy(false);
    }
  }}>
    <Download /> {busy ? "Se importă…" : "Importă catalogul FS22"}
  </Button>;
}
