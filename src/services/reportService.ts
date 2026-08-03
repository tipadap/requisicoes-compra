import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  format,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { Requisition, ReportPeriod } from "@/types";

export function getPeriodRange(period: ReportPeriod, reference: Date = new Date()) {
  switch (period) {
    case "daily":
      return { from: startOfDay(reference).getTime(), to: endOfDay(reference).getTime() };
    case "weekly":
      return {
        from: startOfWeek(reference, { weekStartsOn: 1 }).getTime(),
        to: endOfWeek(reference, { weekStartsOn: 1 }).getTime(),
      };
    case "monthly":
      return { from: startOfMonth(reference).getTime(), to: endOfMonth(reference).getTime() };
    case "annual":
      return { from: startOfYear(reference).getTime(), to: endOfYear(reference).getTime() };
  }
}

export interface GroupedTotal {
  key: string;
  label: string;
  total: number;
  count: number;
}

function groupBy(
  requisitions: Requisition[],
  keyFn: (r: Requisition) => string
): GroupedTotal[] {
  const map = new Map<string, GroupedTotal>();
  for (const r of requisitions) {
    if (r.status !== "approved") continue; // relatório de gasto considera requisições aprovadas
    const key = keyFn(r);
    const current = map.get(key) || { key, label: key, total: 0, count: 0 };
    current.total = Math.round((current.total + r.totalValue) * 100) / 100;
    current.count += 1;
    map.set(key, current);
  }
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function totalsByCategory(requisitions: Requisition[]): GroupedTotal[] {
  return groupBy(requisitions, (r) => r.categoryName);
}

export function totalsByUser(requisitions: Requisition[]): GroupedTotal[] {
  return groupBy(requisitions, (r) => r.requesterName);
}

export function totalsByArea(requisitions: Requisition[]): GroupedTotal[] {
  return groupBy(requisitions, (r) => r.area);
}

export interface TimelinePoint {
  label: string;
  total: number;
}

/** Agrupa o gasto (requisições aprovadas) em uma linha do tempo,
 *  com granularidade adequada ao período selecionado. */
export function buildTimeline(requisitions: Requisition[], period: ReportPeriod): TimelinePoint[] {
  const approved = requisitions.filter((r) => r.status === "approved");
  const bucketFormat =
    period === "daily" ? "HH'h'" : period === "annual" ? "MMM/yy" : "dd/MM";

  const map = new Map<string, number>();
  for (const r of approved) {
    const d = new Date(r.decisionAt || r.createdAt);
    const label = format(d, bucketFormat, { locale: ptBR });
    map.set(label, Math.round(((map.get(label) || 0) + r.totalValue) * 100) / 100);
  }
  return Array.from(map.entries())
    .map(([label, total]) => ({ label, total }))
    .sort((a, b) => (a.label > b.label ? 1 : -1));
}

export function grandTotal(requisitions: Requisition[]): number {
  return Math.round(
    requisitions
      .filter((r) => r.status === "approved")
      .reduce((sum, r) => sum + r.totalValue, 0) * 100
  ) / 100;
}
