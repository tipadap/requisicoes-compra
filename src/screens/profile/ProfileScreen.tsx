import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();
  if (!profile) return null;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        <Text style={styles.area}>{profile.area}</Text>

        <View style={styles.tags}>
          {profile.isAdmin && <Text style={styles.tag}>Administrador</Text>}
          {profile.isManager && <Text style={styles.tag}>Gestor de Área</Text>}
          {profile.isITManager && <Text style={styles.tag}>Gestor de TI</Text>}
          {!profile.isAdmin && !profile.isManager && !profile.isITManager && (
            <Text style={styles.tag}>Colaborador</Text>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
        <Text style={styles.signOutText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 20,
  },
  name: { fontSize: 18, fontWeight: "800", color: colors.text },
  email: { color: colors.textMuted, marginTop: 4 },
  area: { color: colors.textMuted, marginTop: 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  tag: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  signOutButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  signOutText: { color: colors.danger, fontWeight: "700" },
});
