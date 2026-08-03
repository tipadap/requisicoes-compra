import { AppUser, Requisition } from "@/types";

/** Um gestor de TI aprova requisições de categorias marcadas como requiresITApproval.
 *  Um gestor de área aprova requisições da própria área que não exigem aprovação de TI. */
export function canApprove(user: AppUser, requisition: Requisition): boolean {
  if (requisition.status !== "pending") return false;
  if (requisition.requiresITApproval) {
    return user.isITManager && user.active;
  }
  return user.isManager && user.active && user.area === requisition.area;
}

export function canCancel(user: AppUser, requisition: Requisition): boolean {
  return requisition.status === "pending" && requisition.requesterId === user.uid;
}

export function approverRoleLabel(user: AppUser, requisition: Requisition): string {
  return requisition.requiresITApproval ? "Gestor de TI" : "Gestor de Área";
}

export function canSeeAdmin(user: AppUser): boolean {
  return user.isAdmin;
}

export function canSeeApprovals(user: AppUser): boolean {
  return user.isManager || user.isITManager;
}
