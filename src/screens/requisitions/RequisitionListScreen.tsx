import React, { useEffect, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";
import { Requisition } from "@/types";
import { subscribeMyRequisitions } from "@/services/requisitionService";
import { formatCurrency, formatDate } from "@/utils/formatters";
import StatusBadge from "@/components/StatusBadge";

export default function RequisitionListScreen({ navigation }: any) {
  const { profile } = useAuth();
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);

  useEffect(() => {
    if (!profile) return;
    const unsub = subscribeMyRequisitions(profile.uid, setRequisitions);
    return unsub;
  }, [profile]);

  return (
    <View style={styles.container}>
      <FlatList
        data={requisitions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 90 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Você ainda não tem requisições. Toque em "+" para criar a primeira.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate("RequisitionDetail", { requisitionId: item.id })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.category}>{item.categoryName}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.value}>{formatCurrency(item.totalValue)}</Text>
            <Text style={styles.meta}>
              {item.items.length} item(ns) · {formatDate(item.createdAt)}
            </Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("NewRequisition")}>
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 60, paddingHorizontal: 24 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  category: { fontWeight: "700", color: colors.text, fontSize: 15 },
  value: { fontSize: 18, fontWeight: "800", color: colors.primary, marginBottom: 4 },
  meta: { fontSize: 12, color: colors.textMuted },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
});
