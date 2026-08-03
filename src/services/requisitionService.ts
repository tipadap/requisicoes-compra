import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDocs,
  getDoc,
  onSnapshot,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { AppUser, Category, Requisition, RequisitionItem } from "@/types";

const requisitionsCol = collection(db, "requisitions");

export interface NewItemInput {
  description: string;
  justification: string;
  quantity: number;
  unitValue: number;
}

export function buildItems(inputs: NewItemInput[]): RequisitionItem[] {
  return inputs.map((it, idx) => ({
    id: `${Date.now()}-${idx}`,
    description: it.description.trim(),
    justification: it.justification.trim(),
    quantity: it.quantity,
    unitValue: it.unitValue,
    subtotal: Math.round(it.quantity * it.unitValue * 100) / 100,
  }));
}

export function calcTotal(items: RequisitionItem[]): number {
  return Math.round(items.reduce((sum, it) => sum + it.subtotal, 0) * 100) / 100;
}

export async function createRequisition(
  requester: AppUser,
  category: Category,
  itemInputs: NewItemInput[]
): Promise<void> {
  const items = buildItems(itemInputs);
  const totalValue = calcTotal(items);
  const now = Date.now();

  const requisition: Omit<Requisition, "id"> = {
    requesterId: requester.uid,
    requesterName: requester.name,
    area: requester.area,
    categoryId: category.id,
    categoryName: category.name,
    requiresITApproval: category.requiresITApproval,
    items,
    totalValue,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  await addDoc(requisitionsCol, requisition);
}

export async function cancelRequisition(requisitionId: string): Promise<void> {
  await updateDoc(doc(db, "requisitions", requisitionId), {
    status: "cancelled",
    updatedAt: Date.now(),
  });
}

export async function decideRequisition(
  requisitionId: string,
  approver: AppUser,
  approverRoleLabel: string,
  decision: "approved" | "rejected",
  rejectionReason?: string
): Promise<void> {
  await updateDoc(doc(db, "requisitions", requisitionId), {
    status: decision,
    approverId: approver.uid,
    approverName: approver.name,
    approverRoleLabel,
    decisionAt: Date.now(),
    rejectionReason: decision === "rejected" ? (rejectionReason || "").trim() : "",
    updatedAt: Date.now(),
  });
}

/** Acompanha uma requisição específica em tempo real (tela de detalhe). */
export function subscribeRequisition(
  requisitionId: string,
  callback: (item: Requisition | null) => void
) {
  return onSnapshot(doc(db, "requisitions", requisitionId), (snap) => {
    callback(snap.exists() ? ({ id: snap.id, ...snap.data() } as Requisition) : null);
  });
}

/** Minhas requisições (solicitante), em tempo real. */
export function subscribeMyRequisitions(
  uid: string,
  callback: (items: Requisition[]) => void
) {
  const q = query(
    requisitionsCol,
    where("requesterId", "==", uid),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Requisition)));
  });
}

/** Requisições pendentes que o usuário logado pode aprovar. */
export function subscribePendingApprovals(
  user: AppUser,
  callback: (items: Requisition[]) => void
) {
  const clauses = [where("status", "==", "pending")];
  const q = user.isITManager
    ? query(requisitionsCol, where("status", "==", "pending"), where("requiresITApproval", "==", true), orderBy("createdAt", "desc"))
    : query(
        requisitionsCol,
        where("status", "==", "pending"),
        where("requiresITApproval", "==", false),
        where("area", "==", user.area),
        orderBy("createdAt", "desc")
      );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Requisition)));
  });
}

/** Busca requisições dentro de um intervalo de datas (para relatórios). Escopo: admin = tudo. */
export async function fetchRequisitionsForReport(
  scope: { area?: string; onlyIT?: boolean; onlyMine?: string },
  fromTs: number,
  toTs: number
): Promise<Requisition[]> {
  let q = query(
    requisitionsCol,
    where("createdAt", ">=", fromTs),
    where("createdAt", "<=", toTs),
    orderBy("createdAt", "asc")
  );
  if (scope.onlyMine) {
    q = query(
      requisitionsCol,
      where("requesterId", "==", scope.onlyMine),
      where("createdAt", ">=", fromTs),
      where("createdAt", "<=", toTs),
      orderBy("createdAt", "asc")
    );
  } else if (scope.area) {
    q = query(
      requisitionsCol,
      where("area", "==", scope.area),
      where("createdAt", ">=", fromTs),
      where("createdAt", "<=", toTs),
      orderBy("createdAt", "asc")
    );
  } else if (scope.onlyIT) {
    q = query(
      requisitionsCol,
      where("requiresITApproval", "==", true),
      where("createdAt", ">=", fromTs),
      where("createdAt", "<=", toTs),
      orderBy("createdAt", "asc")
    );
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Requisition));
}
