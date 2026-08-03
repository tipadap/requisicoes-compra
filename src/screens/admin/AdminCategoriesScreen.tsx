import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { colors } from "@/theme/colors";
import { Category } from "@/types";
import { listCategories, createCategory, updateCategory, deleteCategory } from "@/services/categoryService";

export default function AdminCategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [requiresIT, setRequiresIT] = useState(false);

  const load = useCallback(() => {
    listCategories().then(setCategories);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleCreate() {
    if (!name.trim()) return;
    await createCategory(name, requiresIT);
    setName("");
    setRequiresIT(false);
    load();
  }

  async function toggleActive(category: Category) {
    await updateCategory(category.id, { active: !category.active });
    load();
  }

  function confirmDelete(category: Category) {
    Alert.alert("Excluir categoria", `Excluir "${category.name}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteCategory(category.id);
          load();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Nova categoria</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Informática, Papelaria, Limpeza..."
          value={name}
          onChangeText={setName}
        />
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Exige aprovação do Gestor de TI</Text>
          <Switch value={requiresIT} onValueChange={setRequiresIT} />
        </View>
        <TouchableOpacity style={styles.addButton} onPress={handleCreate}>
          <Text style={styles.addButtonText}>Adicionar categoria</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{item.name}</Text>
              <Switch value={item.active} onValueChange={() => toggleActive(item)} />
            </View>
            {item.requiresITApproval && <Text style={styles.itTag}>Aprovação de TI</Text>}
            <TouchableOpacity onPress={() => confirmDelete(item)}>
              <Text style={styles.deleteText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  form: { padding: 16, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  switchRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  switchLabel: { fontSize: 13, color: colors.text, flex: 1, marginRight: 12 },
  addButton: { backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 12, alignItems: "center", marginTop: 14 },
  addButtonText: { color: "white", fontWeight: "700" },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontWeight: "700", fontSize: 15, color: colors.text },
  itTag: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.warning,
    backgroundColor: `${colors.warning}20`,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 8,
  },
  deleteText: { color: colors.danger, fontWeight: "600", marginTop: 10, fontSize: 13 },
});
