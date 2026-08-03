import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { formatCurrency } from "@/utils/formatters";
import { NewItemInput } from "@/services/requisitionService";

interface Props {
  index: number;
  item: NewItemInput;
  onChange: (index: number, item: NewItemInput) => void;
  onRemove: (index: number) => void;
  removable: boolean;
}

export default function RequisitionItemForm({ index, item, onChange, onRemove, removable }: Props) {
  const subtotal = (item.quantity || 0) * (item.unitValue || 0);

  function update(field: keyof NewItemInput, value: string) {
    if (field === "quantity" || field === "unitValue") {
      onChange(index, { ...item, [field]: parseFloat(value.replace(",", ".")) || 0 });
    } else {
      onChange(index, { ...item, [field]: value });
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Item {index + 1}</Text>
        {removable && (
          <TouchableOpacity onPress={() => onRemove(index)}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.label}>Descrição do item</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Papel A4"
        value={item.description}
        onChangeText={(v) => update("description", v)}
      />

      <Text style={styles.label}>Justificativa da compra</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Por que este item é necessário?"
        value={item.justification}
        onChangeText={(v) => update("justification", v)}
        multiline
      />

      <View style={styles.row}>
        <View style={styles.col}>
          <Text style={styles.label}>Quantidade</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="0"
            value={item.quantity ? String(item.quantity) : ""}
            onChangeText={(v) => update("quantity", v)}
          />
        </View>
        <View style={styles.col}>
          <Text style={styles.label}>Valor unitário (R$)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="0,00"
            value={item.unitValue ? String(item.unitValue) : ""}
            onChangeText={(v) => update("unitValue", v)}
          />
        </View>
      </View>

      <Text style={styles.subtotal}>Subtotal: {formatCurrency(subtotal)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  title: { fontWeight: "700", color: colors.text },
  label: { fontSize: 12, color: colors.textMuted, marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  multiline: { minHeight: 60, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },
  subtotal: { marginTop: 10, fontWeight: "700", color: colors.primary, textAlign: "right" },
});
