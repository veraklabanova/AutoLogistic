import {
  Material, Batch, Supplier, PurchaseOrder, Order, AuditEntry, DiscrepancyReport,
  type MaterialStatus, type OrderStatus,
} from "./types";

export const suppliers: Supplier[] = [
  { id: "SUP-01", name: "Böhler Edelstahl", leadTimeDays: 14 },
  { id: "SUP-02", name: "ArcelorMittal Ostrava", leadTimeDays: 7 },
  { id: "SUP-03", name: "Thyssenkrupp Materials", leadTimeDays: 21 },
  { id: "SUP-04", name: "Salzgitter Flachstahl", leadTimeDays: 10 },
  { id: "SUP-05", name: "Meusburger Georg", leadTimeDays: 5 },
];

export const materials: Material[] = [
  { id: "MAT-01", name: "Ocelový plech 2mm DC04", code: "DC04-2.0", unit: "kg", supplierId: "SUP-02" },
  { id: "MAT-02", name: "Hliníkový plech 1.5mm EN AW-5754", code: "AW5754-1.5", unit: "kg", supplierId: "SUP-03" },
  { id: "MAT-03", name: "Nerezový plech 1.2mm AISI 304", code: "AISI304-1.2", unit: "kg", supplierId: "SUP-01" },
  { id: "MAT-04", name: "Pozinkovaný plech 1.0mm DX51D", code: "DX51D-1.0", unit: "kg", supplierId: "SUP-04" },
  { id: "MAT-05", name: "Ocelový profil 40x40x3 S235", code: "S235-40x40", unit: "m", supplierId: "SUP-02" },
  { id: "MAT-06", name: "Pružinová ocel 0.8mm C75S", code: "C75S-0.8", unit: "kg", supplierId: "SUP-01" },
  { id: "MAT-07", name: "Mosazná tyč Ø12 CuZn39Pb3", code: "CZ39-R12", unit: "m", supplierId: "SUP-05" },
  { id: "MAT-08", name: "Nástrojová ocel 1.2379 K110", code: "K110-BLOK", unit: "ks", supplierId: "SUP-01" },
  { id: "MAT-09", name: "Ocelová trubka Ø25x2 E235", code: "E235-25x2", unit: "m", supplierId: "SUP-02" },
  { id: "MAT-10", name: "Hliníkový profil 30x30 AlMgSi", code: "ALU-30x30", unit: "m", supplierId: "SUP-03" },
  { id: "MAT-11", name: "Měděný plech 0.5mm Cu-ETP", code: "CU-ETP-05", unit: "kg", supplierId: "SUP-05" },
  { id: "MAT-12", name: "Titanový plech 1.0mm Grade 2", code: "TI-GR2-1.0", unit: "kg", supplierId: "SUP-03" },
];

function d(offset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().split("T")[0];
}

function dt(offset: number, hour = 8): string {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(hour, Math.floor(Math.random() * 60), 0);
  return date.toISOString();
}

export const batches: Batch[] = [
  { id: "BAT-001", materialId: "MAT-01", batchNumber: "SRJ-2024-0451", quantity: 500, location: "A1-03", status: "POKRYTO" },
  { id: "BAT-002", materialId: "MAT-01", batchNumber: "SRJ-2024-0452", quantity: 320, location: "A1-04", status: "POKRYTO" },
  { id: "BAT-003", materialId: "MAT-02", batchNumber: "ALU-2024-0198", quantity: 200, location: "B2-01", status: "POKRYTO" },
  { id: "BAT-004", materialId: "MAT-02", batchNumber: "ALU-2024-0199", quantity: 150, location: "B2-02", status: "KARANTENA", quarantineReason: "Nesoulad množství – fyzicky chybí ~30 kg", reportedBy: "Novák M.", reportedAt: dt(-1, 14) },
  { id: "BAT-005", materialId: "MAT-03", batchNumber: "NRZ-2024-0087", quantity: 100, location: "C1-01", status: "POKRYTO" },
  { id: "BAT-006", materialId: "MAT-04", batchNumber: "PZN-2024-0334", quantity: 800, location: "A2-01", status: "POKRYTO" },
  { id: "BAT-007", materialId: "MAT-04", batchNumber: "PZN-2024-0335", quantity: 600, location: "A2-02", status: "POKRYTO" },
  { id: "BAT-008", materialId: "MAT-05", batchNumber: "PRF-2024-0221", quantity: 50, location: "D1-03", status: "POKRYTO" },
  { id: "BAT-009", materialId: "MAT-06", batchNumber: "PRU-2024-0045", quantity: 30, location: "C2-01", status: "KARANTENA", quarantineReason: "Povrchová koroze – neschváleno QC", reportedBy: "Dvořák P.", reportedAt: dt(-2, 10) },
  { id: "BAT-010", materialId: "MAT-07", batchNumber: "MOS-2024-0112", quantity: 25, location: "E1-01", status: "POKRYTO" },
  { id: "BAT-011", materialId: "MAT-08", batchNumber: "NAS-2024-0018", quantity: 5, location: "F1-01", status: "POKRYTO" },
  { id: "BAT-012", materialId: "MAT-09", batchNumber: "TRB-2024-0278", quantity: 100, location: "D2-01", status: "POKRYTO" },
  { id: "BAT-013", materialId: "MAT-10", batchNumber: "ALP-2024-0156", quantity: 80, location: "B3-01", status: "POKRYTO" },
  { id: "BAT-014", materialId: "MAT-11", batchNumber: "MED-2024-0034", quantity: 15, location: "E2-01", status: "POKRYTO" },
  { id: "BAT-015", materialId: "MAT-12", batchNumber: "TIT-2024-0009", quantity: 10, location: "F2-01", status: "POKRYTO" },
];

export const purchaseOrders: PurchaseOrder[] = [
  { id: "PO-001", materialId: "MAT-02", supplierId: "SUP-03", quantity: 300, orderedAt: d(-5), expectedDelivery: d(3), status: "ACTIVE" },
  { id: "PO-002", materialId: "MAT-06", supplierId: "SUP-01", quantity: 50, orderedAt: d(-10), expectedDelivery: d(2), status: "ACTIVE" },
  { id: "PO-003", materialId: "MAT-12", supplierId: "SUP-03", quantity: 20, orderedAt: d(-3), expectedDelivery: d(12), status: "ACTIVE" },
  { id: "PO-004", materialId: "MAT-01", supplierId: "SUP-02", quantity: 1000, orderedAt: d(-7), expectedDelivery: d(-1), status: "LATE" },
  { id: "PO-005", materialId: "MAT-03", supplierId: "SUP-01", quantity: 150, orderedAt: d(-14), expectedDelivery: d(1), status: "ACTIVE" },
];

export const orders: Order[] = [
  {
    id: "ZAK-001", orderNumber: "2024-VW-0891", customerName: "Volkswagen AG", productName: "Držák motoru – levý",
    expeditionDate: d(5), priority: 1, status: "yellow",
    materials: [
      { materialId: "MAT-01", requiredQuantity: 400, allocatedBatches: ["BAT-001"], status: "POKRYTO" },
      { materialId: "MAT-05", requiredQuantity: 20, allocatedBatches: ["BAT-008"], status: "POKRYTO" },
      { materialId: "MAT-06", requiredQuantity: 15, allocatedBatches: [], status: "OBJEDNANO" },
    ],
  },
  {
    id: "ZAK-002", orderNumber: "2024-BMW-0342", customerName: "BMW Group", productName: "Výztužný rám podvozku",
    expeditionDate: d(3), priority: 2, status: "red",
    materials: [
      { materialId: "MAT-01", requiredQuantity: 600, allocatedBatches: ["BAT-002"], status: "POKRYTO" },
      { materialId: "MAT-02", requiredQuantity: 350, allocatedBatches: ["BAT-003"], status: "CHYBI" },
      { materialId: "MAT-09", requiredQuantity: 40, allocatedBatches: ["BAT-012"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-003", orderNumber: "2024-SKD-1204", customerName: "Škoda Auto", productName: "Příčný nosník přístrojové desky",
    expeditionDate: d(8), priority: 3, status: "green",
    materials: [
      { materialId: "MAT-04", requiredQuantity: 500, allocatedBatches: ["BAT-006"], status: "POKRYTO" },
      { materialId: "MAT-10", requiredQuantity: 30, allocatedBatches: ["BAT-013"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-004", orderNumber: "2024-AUD-0567", customerName: "Audi AG", productName: "Kryt turbodmychadla",
    expeditionDate: d(6), priority: 4, status: "purple",
    materials: [
      { materialId: "MAT-03", requiredQuantity: 80, allocatedBatches: ["BAT-005"], status: "POKRYTO" },
      { materialId: "MAT-06", requiredQuantity: 25, allocatedBatches: [], status: "KARANTENA" },
    ],
  },
  {
    id: "ZAK-005", orderNumber: "2024-POR-0089", customerName: "Porsche AG", productName: "Příruba výfukového svodu",
    expeditionDate: d(10), priority: 5, status: "green",
    materials: [
      { materialId: "MAT-03", requiredQuantity: 30, allocatedBatches: ["BAT-005"], status: "POKRYTO" },
      { materialId: "MAT-08", requiredQuantity: 2, allocatedBatches: ["BAT-011"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-006", orderNumber: "2024-MER-0231", customerName: "Mercedes-Benz", productName: "Konzole řízení",
    expeditionDate: d(4), priority: 6, status: "red",
    materials: [
      { materialId: "MAT-01", requiredQuantity: 250, allocatedBatches: [], status: "CHYBI" },
      { materialId: "MAT-07", requiredQuantity: 10, allocatedBatches: ["BAT-010"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-007", orderNumber: "2024-VLV-0178", customerName: "Volvo Cars", productName: "Výztuha A-sloupku",
    expeditionDate: d(12), priority: 7, status: "green",
    materials: [
      { materialId: "MAT-04", requiredQuantity: 300, allocatedBatches: ["BAT-007"], status: "POKRYTO" },
      { materialId: "MAT-09", requiredQuantity: 60, allocatedBatches: ["BAT-012"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-008", orderNumber: "2024-RNO-0445", customerName: "Renault Group", productName: "Držák intercooleru",
    expeditionDate: d(7), priority: 8, status: "yellow",
    materials: [
      { materialId: "MAT-02", requiredQuantity: 120, allocatedBatches: [], status: "OBJEDNANO" },
      { materialId: "MAT-11", requiredQuantity: 8, allocatedBatches: ["BAT-014"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-009", orderNumber: "2024-STL-0067", customerName: "Stellantis", productName: "Podpěra chladiče",
    expeditionDate: d(15), priority: 9, status: "green",
    materials: [
      { materialId: "MAT-04", requiredQuantity: 200, allocatedBatches: ["BAT-006"], status: "POKRYTO" },
      { materialId: "MAT-05", requiredQuantity: 15, allocatedBatches: ["BAT-008"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-010", orderNumber: "2024-TYT-0912", customerName: "Toyota Motor Europe", productName: "Výlisek blatníku – zadní",
    expeditionDate: d(2), priority: 10, status: "red",
    materials: [
      { materialId: "MAT-12", requiredQuantity: 15, allocatedBatches: ["BAT-015"], status: "CHYBI" },
      { materialId: "MAT-01", requiredQuantity: 300, allocatedBatches: ["BAT-001"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-011", orderNumber: "2024-HYU-0334", customerName: "Hyundai Motor", productName: "Příruba tlumení vibrací",
    expeditionDate: d(9), priority: 11, status: "green",
    materials: [
      { materialId: "MAT-07", requiredQuantity: 12, allocatedBatches: ["BAT-010"], status: "POKRYTO" },
      { materialId: "MAT-08", requiredQuantity: 1, allocatedBatches: ["BAT-011"], status: "POKRYTO" },
    ],
  },
  {
    id: "ZAK-012", orderNumber: "2024-FRD-0556", customerName: "Ford Europe", productName: "Krytka diferenciálu",
    expeditionDate: d(11), priority: 12, status: "yellow",
    materials: [
      { materialId: "MAT-03", requiredQuantity: 50, allocatedBatches: [], status: "OBJEDNANO" },
      { materialId: "MAT-09", requiredQuantity: 20, allocatedBatches: ["BAT-012"], status: "POKRYTO" },
    ],
  },
];

export const discrepancies: DiscrepancyReport[] = [
  { id: "DIS-001", batchId: "BAT-004", materialId: "MAT-02", reportedBy: "Novák M.", reportedAt: dt(-1, 14), reason: "Nesoulad množství – fyzicky chybí ~30 kg", status: "OPEN" },
  { id: "DIS-002", batchId: "BAT-009", materialId: "MAT-06", reportedBy: "Dvořák P.", reportedAt: dt(-2, 10), reason: "Povrchová koroze – neschváleno QC", status: "OPEN" },
  { id: "DIS-003", batchId: "BAT-006", materialId: "MAT-04", reportedBy: "Horák J.", reportedAt: dt(-5, 9), reason: "Špatné rozměry – deformace při přepravě", status: "CONFIRMED", resolvedBy: "Skladník K.", resolvedAt: dt(-4, 11) },
];

export const auditLog: AuditEntry[] = [
  { id: "AUD-001", timestamp: dt(-5, 8), user: "Ing. Černý", role: "PM", action: "PRIORITY_CHANGE", entity: "Zakázka", entityId: "ZAK-002", details: "Priorita změněna z 5 na 2 (urgentní požadavek BMW)" },
  { id: "AUD-002", timestamp: dt(-4, 9), user: "Kovářová L.", role: "NAKUP", action: "PO_CREATED", entity: "Objednávka", entityId: "PO-001", details: "Vytvořena objednávka hliníku 300 kg u Thyssenkrupp" },
  { id: "AUD-003", timestamp: dt(-3, 14), user: "Novák M.", role: "VYROBA", action: "DISCREPANCY", entity: "Šarže", entityId: "BAT-004", details: "Nahlášen nesoulad – chybí ~30 kg hliníkového plechu" },
  { id: "AUD-004", timestamp: dt(-3, 15), user: "Systém", role: "ADMIN", action: "AUTO_QUARANTINE", entity: "Šarže", entityId: "BAT-004", details: "Automatická karanténa šarže ALU-2024-0199" },
  { id: "AUD-005", timestamp: dt(-3, 15), user: "Systém", role: "ADMIN", action: "REALLOC", entity: "Zakázka", entityId: "ZAK-002", details: "Přepočet alokací – deficit 150 kg MAT-02 pro ZAK-002" },
  { id: "AUD-006", timestamp: dt(-2, 10), user: "Dvořák P.", role: "VYROBA", action: "DISCREPANCY", entity: "Šarže", entityId: "BAT-009", details: "Nahlášena koroze na pružinové oceli C75S" },
  { id: "AUD-007", timestamp: dt(-2, 11), user: "Ing. Černý", role: "PM", action: "OVERRIDE", entity: "Alokace", entityId: "BAT-001", details: "Manuální přesun 100 kg DC04 ze ZAK-001 na ZAK-006" },
  { id: "AUD-008", timestamp: dt(-1, 8), user: "Systém", role: "ADMIN", action: "SYNC", entity: "Helios", entityId: "SYNC-448", details: "Synchronizace dat z Helios DB – 12 položek aktualizováno" },
  { id: "AUD-009", timestamp: dt(-1, 9), user: "Kovářová L.", role: "NAKUP", action: "PO_CREATED", entity: "Objednávka", entityId: "PO-003", details: "Objednán titanový plech 20 kg u Thyssenkrupp" },
  { id: "AUD-010", timestamp: dt(0, 7), user: "Systém", role: "ADMIN", action: "SYNC", entity: "Helios", entityId: "SYNC-449", details: "Synchronizace dat z Helios DB – 8 položek aktualizováno" },
  { id: "AUD-011", timestamp: dt(-4, 11), user: "Skladník K.", role: "SKLAD", action: "DISCREPANCY_RESOLVED", entity: "Šarže", entityId: "BAT-006", details: "Potvrzena neshoda – opravná inventura v Heliosu" },
  { id: "AUD-012", timestamp: dt(-1, 16), user: "Ing. Černý", role: "PM", action: "PRIORITY_CHANGE", entity: "Zakázka", entityId: "ZAK-010", details: "Priorita změněna z 12 na 10 (blížící se expedice)" },
];

export function getStatusColor(status: MaterialStatus): string {
  switch (status) {
    case "CHYBI": return "text-red-600 bg-red-50 border-red-200";
    case "OBJEDNANO": return "text-amber-600 bg-amber-50 border-amber-200";
    case "POKRYTO": return "text-green-600 bg-green-50 border-green-200";
    case "KARANTENA": return "text-purple-600 bg-purple-50 border-purple-200";
  }
}

export function getStatusLabel(status: MaterialStatus): string {
  switch (status) {
    case "CHYBI": return "Chybí";
    case "OBJEDNANO": return "Objednáno";
    case "POKRYTO": return "Pokryto";
    case "KARANTENA": return "V karanténě";
  }
}

export function getOrderStatusColor(status: OrderStatus): string {
  switch (status) {
    case "red": return "bg-red-500";
    case "yellow": return "bg-amber-400";
    case "green": return "bg-green-500";
    case "purple": return "bg-purple-500";
  }
}

export function getMaterial(id: string): Material | undefined {
  return materials.find((m) => m.id === id);
}

export function getSupplier(id: string): Supplier | undefined {
  return suppliers.find((s) => s.id === id);
}

export function getBatch(id: string): Batch | undefined {
  return batches.find((b) => b.id === id);
}
