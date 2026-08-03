export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("pt-BR");
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("pt-BR");
}

export const statusLabels: Record<string, string> = {
  pending: "Pendente",
  approved: "Aprovada",
  rejected: "Reprovada",
  cancelled: "Cancelada",
};

export const statusColors: Record<string, string> = {
  pending: "#F9A825",
  approved: "#2E7D32",
  rejected: "#C62828",
  cancelled: "#6B7280",
};
