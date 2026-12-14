import { describe, it, expect, vi } from "vitest";
import { BackupService } from "../../src/services/storage/backupService";

vi.mock("expo-file-system/legacy", () => ({
  cacheDirectory: "file:///mock/cache/",
  documentDirectory: "file:///mock/documents/",
  writeAsStringAsync: vi.fn().mockResolvedValue(undefined),
  EncodingType: { UTF8: "utf8" },
}));

vi.mock("expo-sharing", () => ({
  isAvailableAsync: vi.fn().mockResolvedValue(true),
  shareAsync: vi.fn().mockResolvedValue(undefined),
}));

describe("BackupService", () => {
  it("exports database records to a structured JSON file and invokes sharing", async () => {
    const mockDb = {
      getAllAsync: vi.fn().mockImplementation((query: string) => {
        if (query.includes("FROM stores")) {
          return Promise.resolve([{ id: 1, name: "Biedronka" }]);
        }
        if (query.includes("FROM documents")) {
          return Promise.resolve([
            { id: "doc-1", title: "Zakupy spozywcze", total_amount: 54.32 },
          ]);
        }
        return Promise.resolve([]);
      }),
      withTransactionAsync: vi.fn(),
      runAsync: vi.fn(),
    };

    const service = new BackupService(mockDb as any);
    const result = await service.exportBackup();

    expect(result.success).toBe(true);
    expect(result.documentCount).toBe(1);
    expect(result.filePath).toContain("doculocker-backup-");
    expect(mockDb.getAllAsync).toHaveBeenCalledTimes(5);
  });

  it("restores backup payload within a transaction", async () => {
    const mockDb = {
      getAllAsync: vi.fn(),
      withTransactionAsync: vi.fn().mockImplementation(async (cb) => cb()),
      runAsync: vi.fn().mockResolvedValue({ changes: 1 }),
    };

    const validPayload = JSON.stringify({
      version: 1,
      appName: "DocuLocker",
      createdAt: new Date().toISOString(),
      stores: [{ id: 1, name: "MediaMarkt", tax_id: "1234567890" }],
      documents: [
        {
          id: "doc-100",
          title: "Ekspres do kawy",
          total_amount: 1999.0,
          purchase_date: "2026-01-10",
        },
      ],
      warranties: [
        {
          id: "war-100",
          document_id: "doc-100",
          duration_months: 24,
          start_date: "2026-01-10",
          end_date: "2028-01-10",
          status: "ACTIVE",
        },
      ],
    });

    const service = new BackupService(mockDb as any);
    const result = await service.importBackup(validPayload);

    expect(result.success).toBe(true);
    expect(result.importedCount).toBe(1);
    expect(mockDb.runAsync).toHaveBeenCalled();
  });

  it("rejects malformed backup payload", async () => {
    const mockDb = {
      getAllAsync: vi.fn(),
      withTransactionAsync: vi.fn(),
      runAsync: vi.fn(),
    };

    const invalidPayload = JSON.stringify({
      appName: "OtherApp",
    });

    const service = new BackupService(mockDb as any);
    await expect(service.importBackup(invalidPayload)).rejects.toThrow(
      "Nieprawidlowy format",
    );
  });
});
