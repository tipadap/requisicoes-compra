import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";
import { Category } from "@/types";
import { listCategories } from "@/services/categoryService";
import { createRequisition, calcTotal, buildItems, NewItemInput } from "@/services/requisitionService";
import { formatCurrency } from "@/utils/formatters";
import RequisitionItemForm from "@/components/RequisitionItemForm";

const emptyItem: NewItemInput = { description: "", justification: "", quantity: 1, unitValue: 0 };

export default function NewRequisitionScreen({ navigation }: any) {
  const { profile } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string>("");
  const [items, setItems] = useState<NewItemInput[]>([{ ...emptyItem }]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    listCategories(true)
      .then((cats) => {
        setCategories(cats);
        if (cats.length) setCategoryId(cats[0].id);
      })
      .finally(() => setLoadingCategories(false));
  }, []);

  function updateItem(index: number, item: NewItemInput) {
    setItems((prev) => prev.map((it, i) => (i === index ? item : it)));
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function addItem() {
    setItems((prev) => [...prev, { ...emptyItem }]);
  }

  const total = calcTotal(buildItems(items));

  async function handleSubmit() {
    if (!profile) return;
    const category = categories.find((c) => c.id === categoryId);
    if (!category) {
      Alert.alert("Selecione uma categoria");
      return;
    }
    const invalid = items.some(
      (it) => !it.description.trim() || !it.justification.trim() || it.quantity <= 0 || it.unitValue <= 0
    );
    if (invalid) {
      Alert.alert("Preencha todos os campos de cada item (descrição, justificativa, quantidade e valor).");
      return;
    }

    setSubmitting(true);
    try {
      await createRequisition(profile, category, items);
      Alert.alert("Requisição enviada", "Sua requisição foi enviada para aprovação.");
      navigation.navigate("RequisitionList");
    } catch (e) {
      Alert.alert("Erro", "Não foi possível enviar a requisição. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingCategories) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.label}>Categoria</Text>
      <View style={styles.pickerWrapper}>
        <Picker selectedValue={categoryId} onValueChange={setCategoryId}>
          {categories.map((c) => (
            <Picker.Item key={c.id} label={c.name} value={c.id} />
          ))}
        </Picker>
      </View>
      {categories.find((c) => c.id === categoryId)?.requiresITApproval && (
        <Text style={styles.itNotice}>
          Esta categoria exige aprovação do gestor de TI.
        </Text>
      )}

      <Text style={[styles.label, { marginTop: 20 }]}>Itens da requisição</Text>
      {items.map((item, index) => (
        <RequisitionItemForm
          key={index}
          index={index}
          item={item}
          onChange={updateItem}
          onRemove={removeItem}
          removable={items.length > 1}
        />
      ))}

      <TouchableOpacity style={styles.addButton} onPress={addItem}>
        <Text style={styles.addButtonText}>+ Adicionar item</Text>
      </TouchableOpacity>

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total da requisição</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, submitting && { opacity: 0.7 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.submitText}>Enviar para aprovação</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginBottom: 6 },
  pickerWrapper: {
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itNotice: { color: colors.warning, fontSize: 12, marginTop: 6, fontWeight: "600" },
  addButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: { color: colors.primary, fontWeight: "700" },
  totalBox: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  totalLabel: { fontSize: 14, color: colors.textMuted, fontWeight: "600" },
  totalValue: { fontSize: 20, fontWeight: "800", color: colors.primary },
  submitButton: { backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 14, alignItems: "center" },
  submitText: { color: "white", fontWeight: "700", fontSize: 15 },
});
