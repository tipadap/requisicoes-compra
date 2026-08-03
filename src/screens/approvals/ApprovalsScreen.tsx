import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";
import { Requisition } from "@/types";
import { subscribePendingApprovals } from "@/services/requisitionService";
import { formatCurrency, formatDate } from "@/utils/formatters";

export default function ApprovalsScreen({ navigation }: any) {
  const { profile } = useAuth();
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);

  useEffect(() => {
    if (!profile) return;
    const unsub = subscribePendingApprovals(profile, setRequisitions);
    return unsub;
  }, [profile]);

  return (
    <View style={styles.container}>
      <FlatList
        data={requisitions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={<Text style={styles.header}>Requisições pendentes de aprovação</Text>}
        ListEmptyComponent={<Text style={styles.empty}>Nenhuma requisição pendente no momento.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("RequisitionDetail", { requisitionId: item.id })}
          >
            <Text style={styles.category}>{item.categoryName}</Text>
            <Text style={styles.requester}>{item.requesterName} · {item.area}</Text>
            <Text style={styles.value}>{formatCurrency(item.totalValue)}</Text>
            <Text style={styles.meta}>{item.items.length} item(ns) · {formatDate(item.createdAt)}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { fontSize: 15, fontWeight: "700", color: colors.text, marginBottom: 12 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  category: { fontWeight: "700", color: colors.text, fontSize: 15, marginBottom: 4 },
  requester: { color: colors.textMuted, fontSize: 13, marginBottom: 6 },
  value: { fontSize: 18, fontWeight: "800", color: colors.primary },
  meta: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
});
