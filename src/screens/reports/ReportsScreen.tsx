import React, { useEffect, useMemo, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, ActivityIndicator } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { LineChart } from "react-native-chart-kit";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";
import { Requisition, ReportPeriod } from "@/types";
import { fetchRequisitionsForReport } from "@/services/requisitionService";
import {
  getPeriodRange,
  totalsByCategory,
  totalsByUser,
  totalsByArea,
  buildTimeline,
  grandTotal,
  GroupedTotal,
} from "@/services/reportService";
import { formatCurrency } from "@/utils/formatters";

const periods: { key: ReportPeriod; label: string }[] = [
  { key: "daily", label: "Diário" },
  { key: "weekly", label: "Semanal" },
  { key: "monthly", label: "Mensal" },
  { key: "annual", label: "Anual" },
];

const screenWidth = Dimensions.get("window").width - 32;

const chartConfig = {
  backgroundGradientFrom: "#FFFFFF",
  backgroundGradientTo: "#FFFFFF",
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(11, 61, 145, ${opacity})`,
  labelColor: () => colors.textMuted,
  barPercentage: 0.6,
};

export default function ReportsScreen() {
  const { profile } = useAuth();
  const [period, setPeriod] = useState<ReportPeriod>("monthly");
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    const { from, to } = getPeriodRange(period);

    const scope = profile.isAdmin
      ? {}
      : profile.isITManager
      ? { onlyIT: true }
      : profile.isManager
      ? { area: profile.area }
      : { onlyMine: profile.uid };

    fetchRequisitionsForReport(scope, from, to)
      .then(setRequisitions)
      .finally(() => setLoading(false));
  }, [profile, period]);

  const byCategory = useMemo(() => totalsByCategory(requisitions), [requisitions]);
  const byUser = useMemo(() => totalsByUser(requisitions), [requisitions]);
  const byArea = useMemo(() => totalsByArea(requisitions), [requisitions]);
  const timeline = useMemo(() => buildTimeline(requisitions, period), [requisitions, period]);
  const total = useMemo(() => grandTotal(requisitions), [requisitions]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={styles.pickerWrapper}>
        <Picker selectedValue={period} onValueChange={(v) => setPeriod(v)}>
          {periods.map((p) => (
            <Picker.Item key={p.key} label={p.label} value={p.key} />
          ))}
        </Picker>
      </View>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total aprovado no período</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : requisitions.filter((r) => r.status === "approved").length === 0 ? (
        <Text style={styles.empty}>Nenhuma requisição aprovada neste período.</Text>
      ) : (
        <>
          <ReportSection title="Linha do tempo de gasto">
            <LineChart
              data={{
                labels: timeline.map((t) => t.label),
                datasets: [{ data: timeline.map((t) => t.total) }],
              }}
              width={screenWidth}
              height={200}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          </ReportSection>

          <ReportSection title="Gasto por categoria">
            <GroupedList items={byCategory} />
          </ReportSection>

          <ReportSection title="Gasto por usuário">
            <GroupedList items={byUser} />
          </ReportSection>

          <ReportSection title="Gasto por área">
            <GroupedList items={byArea} />
          </ReportSection>
        </>
      )}
    </ScrollView>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function GroupedList({ items }: { items: GroupedTotal[] }) {
  if (!items.length) return <Text style={styles.empty}>Sem dados.</Text>;
  const max = Math.max(...items.map((i) => i.total));
  return (
    <View>
      {items.map((item) => (
        <View key={item.key} style={styles.barRow}>
          <View style={styles.barLabelRow}>
            <Text style={styles.barLabel}>{item.label}</Text>
            <Text style={styles.barValue}>{formatCurrency(item.total)}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${max ? (item.total / max) * 100 : 0}%` }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  pickerWrapper: { backgroundColor: colors.card, borderRadius: 8, borderWidth: 1, borderColor: colors.border, marginBottom: 16 },
  totalBox: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  totalLabel: { fontSize: 13, color: colors.textMuted, fontWeight: "600" },
  totalValue: { fontSize: 24, fontWeight: "800", color: colors.primary, marginTop: 4 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 30 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 10 },
  chart: { borderRadius: 12 },
  barRow: { marginBottom: 12 },
  barLabelRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  barLabel: { fontSize: 13, color: colors.text, fontWeight: "600" },
  barValue: { fontSize: 13, color: colors.textMuted },
  barTrack: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden" },
  barFill: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
});
