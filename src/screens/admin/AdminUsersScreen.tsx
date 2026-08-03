import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Switch } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { colors } from "@/theme/colors";
import { AppUser } from "@/types";
import { listUsers, setUserActive, deleteUserProfile } from "@/services/userService";

export default function AdminUsersScreen({ navigation }: any) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    listUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function toggleActive(user: AppUser) {
    await setUserActive(user.uid, !user.active);
    load();
  }

  function confirmDelete(user: AppUser) {
    Alert.alert(
      "Excluir usuário",
      `Excluir o cadastro de ${user.name}? Isso remove o acesso dele ao sistema. Para excluir também o login (autenticação), veja as instruções no README.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            await deleteUserProfile(user.uid);
            load();
          },
        },
      ]
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.newButton}
          onPress={() => navigation.navigate("AdminUserForm")}
        >
          <Text style={styles.newButtonText}>+ Novo usuário</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.categoriesButton}
          onPress={() => navigation.navigate("AdminCategories")}
        >
          <Text style={styles.categoriesButtonText}>Categorias</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        keyExtractor={(u) => u.uid}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{item.name}</Text>
              <Switch value={item.active} onValueChange={() => toggleActive(item)} />
            </View>
            <Text style={styles.email}>{item.email}</Text>
            <Text style={styles.area}>{item.area}</Text>
            <View style={styles.tags}>
              {item.isAdmin && <Text style={styles.tag}>Admin</Text>}
              {item.isManager && <Text style={styles.tag}>Gestor de Área</Text>}
              {item.isITManager && <Text style={styles.tag}>Gestor de TI</Text>}
              {!item.active && <Text style={[styles.tag, styles.tagInactive]}>Inativo</Text>}
            </View>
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
  actionsRow: { flexDirection: "row", gap: 10, padding: 16, paddingBottom: 0 },
  newButton: { flex: 1, backgroundColor: colors.primary, borderRadius: 8, paddingVertical: 12, alignItems: "center" },
  newButtonText: { color: "white", fontWeight: "700" },
  categoriesButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  categoriesButtonText: { color: colors.primary, fontWeight: "700" },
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
  email: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  area: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 },
  tag: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tagInactive: { color: colors.danger, backgroundColor: `${colors.danger}15` },
  deleteText: { color: colors.danger, fontWeight: "600", marginTop: 10, fontSize: 13 },
});
