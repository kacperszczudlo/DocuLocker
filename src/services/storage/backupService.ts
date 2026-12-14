import type { SqlDatabase } from "@/database/connection";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

export interface BackupPayload {
  version: number;
  appName: string;
  createdAt: string;
  stores: unknown[];
  categories: unknown[];
  documents: unknown[];
  warranties: unknown[];
  attachments: unknown[];
}

export interface BackupExportResult {
  success: boolean;
  documentCount: number;
  filePath: string;
}

/**
 * Serwis lokalnej kopii zapasowej i migracji danych DocuLocker (BackupService).
 *
 * Umozliwia wyeksportowanie pelnej bazy dokumentow, gwarancji i sklepow
 * do znormalizowanego, przenosnego pliku JSON bez udzialu jakichkolwiek serwerow.
 */
export class BackupService {
  private readonly db: SqlDatabase;

  constructor(db: SqlDatabase) {
    this.db = db;
  }

  /**
   * Generuje zrzut bazy danych w formacie JSON i otwiera natywne okno udostępniania Androida.
   */
  async exportBackup(): Promise<BackupExportResult> {
    const stores = await this.db.getAllAsync("SELECT * FROM stores;");
    const categories = await this.db.getAllAsync("SELECT * FROM categories;");
    const documents = await this.db.getAllAsync("SELECT * FROM documents;");
    const warranties = await this.db.getAllAsync("SELECT * FROM warranties;");
    const attachments = await this.db.getAllAsync(
      "SELECT * FROM document_attachments;",
    );

    const payload: BackupPayload = {
      version: 1,
      appName: "DocuLocker",
      createdAt: new Date().toISOString(),
      stores,
      categories,
      documents,
      warranties,
      attachments,
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const dateStamp = new Date().toISOString().split("T")[0];
    const fileName = `doculocker-backup-${dateStamp}.json`;
    const targetDir =
      FileSystem.cacheDirectory ?? FileSystem.documentDirectory ?? "";
    const filePath = targetDir.endsWith("/")
      ? `${targetDir}${fileName}`
      : `${targetDir}/${fileName}`;

    await FileSystem.writeAsStringAsync(filePath, jsonString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const isSharingAvailable = await Sharing.isAvailableAsync();
    if (isSharingAvailable) {
      await Sharing.shareAsync(filePath, {
        mimeType: "application/json",
        dialogTitle: "Kopia zapasowa sejfu DocuLocker",
        UTI: "public.json",
      });
    }

    return {
      success: true,
      documentCount: documents.length,
      filePath,
    };
  }

  /**
   * Waliduje i odtwarza dane z zawartosci pliku JSON wewnatrz transakcji.
   */
  async importBackup(
    jsonContent: string,
  ): Promise<{ success: boolean; importedCount: number }> {
    const parsed = JSON.parse(jsonContent) as Partial<BackupPayload>;
    if (
      !parsed ||
      parsed.appName !== "DocuLocker" ||
      !Array.isArray(parsed.documents)
    ) {
      throw new Error("Nieprawidlowy format pliku kopii zapasowej DocuLocker.");
    }

    let count = 0;
    await this.db.withTransactionAsync(async () => {
      // Przywracanie sklepow
      if (Array.isArray(parsed.stores)) {
        for (const s of parsed.stores as Record<string, unknown>[]) {
          await this.db.runAsync(
            `INSERT OR IGNORE INTO stores (id, name, tax_id, normalized_name, created_at)
             VALUES (?, ?, ?, ?, ?)`,
            s.id,
            s.name,
            s.tax_id ?? null,
            s.normalized_name ?? null,
            s.created_at ?? new Date().toISOString(),
          );
        }
      }

      // Przywracanie dokumentow
      for (const d of parsed.documents as Record<string, unknown>[]) {
        await this.db.runAsync(
          `INSERT OR REPLACE INTO documents 
           (id, title, store_id, category_id, total_amount, currency, purchase_date, document_type, notes, raw_ocr_text, is_favorite, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          d.id,
          d.title,
          d.store_id ?? null,
          d.category_id ?? null,
          d.total_amount,
          d.currency ?? "PLN",
          d.purchase_date,
          d.document_type ?? "RECEIPT",
          d.notes ?? null,
          d.raw_ocr_text ?? null,
          d.is_favorite ?? 0,
          d.created_at ?? new Date().toISOString(),
          d.updated_at ?? new Date().toISOString(),
        );
        count++;
      }

      // Przywracanie gwarancji
      if (Array.isArray(parsed.warranties)) {
        for (const w of parsed.warranties as Record<string, unknown>[]) {
          await this.db.runAsync(
            `INSERT OR REPLACE INTO warranties 
             (id, document_id, duration_months, start_date, end_date, return_deadline, status, service_notes, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            w.id,
            w.document_id,
            w.duration_months ?? 24,
            w.start_date,
            w.end_date,
            w.return_deadline ?? null,
            w.status ?? "ACTIVE",
            w.service_notes ?? null,
            w.created_at ?? new Date().toISOString(),
          );
        }
      }
    });

    return {
      success: true,
      importedCount: count,
    };
  }
}
