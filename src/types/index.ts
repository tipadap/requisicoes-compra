export interface AppUser {
  uid: string;
  name: string;
  email: string;
  area: string;
  isManager: boolean; // gestor de área - aprova requisições da própria área
  isITManager: boolean; // gestor de TI - aprova requisições de categoria "Informática"
  isAdmin: boolean; // cadastra usuários e categorias
  active: boolean;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  requiresITApproval: boolean; // true para categorias como "Informática"
  active: boolean;
  createdAt: number;
}

export interface RequisitionItem {
  id: string;
  description: string;
  justification: string;
  quantity: number;
  unitValue: number;
  subtotal: number;
}

export type RequisitionStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface Requisition {
  id: string;
  requesterId: string;
  requesterName: string;
  area: string;
  categoryId: string;
  categoryName: string;
  requiresITApproval: boolean;
  items: RequisitionItem[];
  totalValue: number;
  status: RequisitionStatus;
  approverId?: string;
  approverName?: string;
  approverRoleLabel?: string; // "Gestor de Área" | "Gestor de TI"
  decisionAt?: number;
  rejectionReason?: string;
  createdAt: number;
  updatedAt: number;
}

export type ReportPeriod = "daily" | "weekly" | "monthly" | "annual";
