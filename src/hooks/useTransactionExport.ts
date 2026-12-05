import { useState } from "react";
import { exportTransactions } from "@/api/endpoints/transactions";
import type { TxType } from "@/api/endpoints/transactions";
import { downloadBlob } from "@/lib/download";

/** Reusable statement export logic. Owner supplies the params and filename. */
export function useTransactionExport() {
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  async function exportStatement(params: { type: TxType; search: string }, filename = "paysplit-statement.csv") {
    setExporting(true);
    setExportError(null);
    try {
      downloadBlob(await exportTransactions(params), filename);
    } catch {
      setExportError("Couldn't export your statement. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return { exporting, exportError, exportStatement };
}
