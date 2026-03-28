export type MaterialStatus = "CHYBI" | "OBJEDNANO" | "POKRYTO" | "KARANTENA";

export type OrderStatus = "green" | "yellow" | "red" | "purple";

export type UserRole = "PM" | "NAKUP" | "VYROBA" | "SKLAD" | "ADMIN";

export interface Material {
  id: string;
  name: string;
  code: string;
  unit: string;
  supplierId: string;
}

export interface Batch {
  id: string;
  materialId: string;
  batchNumber: string;
  quantity: number;
  location: string;
  status: MaterialStatus;
  quarantineReason?: string;
  reportedBy?: string;
  reportedAt?: string;
}

export interface Supplier {
  id: string;
  name: string;
  leadTimeDays: number;
}

export interface PurchaseOrder {
  id: string;
  materialId: string;
  supplierId: string;
  quantity: number;
  orderedAt: string;
  expectedDelivery: string;
  status: "ACTIVE" | "DELIVERED" | "LATE";
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  expeditionDate: string;
  priority: number;
  status: OrderStatus;
  materials: OrderMaterial[];
}

export interface OrderMaterial {
  materialId: string;
  requiredQuantity: number;
  allocatedBatches: string[];
  status: MaterialStatus;
}

export interface Allocation {
  id: string;
  orderId: string;
  batchId: string;
  materialId: string;
  quantity: number;
  allocatedAt: string;
  allocatedBy: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  entity: string;
  entityId: string;
  details: string;
}

export interface DiscrepancyReport {
  id: string;
  batchId: string;
  materialId: string;
  reportedBy: string;
  reportedAt: string;
  reason: string;
  status: "OPEN" | "CONFIRMED" | "REJECTED";
  resolvedBy?: string;
  resolvedAt?: string;
}
