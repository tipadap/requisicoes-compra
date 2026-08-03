import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { RequisitionStatus } from "@/types";
import { statusColors, statusLabels } from "@/utils/formatters";

export default function StatusBadge({ status }: { status: RequisitionStatus }) {
  const color = statusColors[status];
  return (
    <View style={[styles.badge, { backgroundColor: `${color}20`, borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{statusLabels[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  text: { fontSize: 12, fontWeight: "700" },
});
