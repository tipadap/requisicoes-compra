import React from "react";
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { useAuth } from "@/contexts/AuthContext";
import { colors } from "@/theme/colors";
import LoginScreen from "@/screens/auth/LoginScreen";
import AppTabs from "@/navigation/AppTabs";

export default function RootNavigator() {
  const { firebaseUid, profile, loading, signOut } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!firebaseUid) {
    return (
      <NavigationContainer>
        <LoginScreen />
      </NavigationContainer>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Cadastro não encontrado</Text>
        <Text style={styles.subtitle}>
          Seu usuário está autenticado, mas não há um perfil cadastrado no sistema. Fale com o
          administrador de TI.
        </Text>
        <TouchableOpacity style={styles.button} onPress={signOut}>
          <Text style={styles.buttonText}>Sair</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!profile.active) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Conta inativa</Text>
        <Text style={styles.subtitle}>
          Seu acesso foi desativado. Fale com o administrador de TI para reativá-lo.
        </Text>
        <TouchableOpacity style={styles.button} onPress={signOut}>
          <Text style={styles.buttonText}>Sair</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppTabs />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.background,
  },
  title: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: "center", marginBottom: 24 },
  button: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  buttonText: { color: "white", fontWeight: "600" },
});
