import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import { colors } from "@/theme/colors";
import { createUser } from "@/services/userService";

export default function AdminUserFormScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [area, setArea] = useState("");
  const [isManager, setIsManager] = useState(false);
  const [isITManager, setIsITManager] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!name.trim() || !email.trim() || !area.trim() || password.length < 6) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha nome, e-mail e área. A senha inicial deve ter ao menos 6 caracteres."
      );
      return;
    }
    setSubmitting(true);
    try {
      await createUser({ name, email, password, area, isManager, isITManager, isAdmin });
      Alert.alert("Usuário criado", "O usuário foi cadastrado com sucesso.");
      navigation.goBack();
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Não foi possível criar o usuário.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>Nome completo</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />

      <Text style={styles.label}>E-mail (usuário de login)</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Senha inicial (mín. 6 caracteres)</Text>
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />

      <Text style={styles.label}>Área / Departamento</Text>
      <TextInput style={styles.input} value={area} onChangeText={setArea} placeholder="Ex: Financeiro" />

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Gestor de Área (aprova requisições da sua área)</Text>
        <Switch value={isManager} onValueChange={setIsManager} />
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Gestor de TI (aprova requisições de Informática)</Text>
        <Switch value={isITManager} onValueChange={setIsITManager} />
      </View>

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Administrador (cadastra usuários e categorias)</Text>
        <Switch value={isAdmin} onValueChange={setIsAdmin} />
      </View>

      <TouchableOpacity
        style={[styles.submitButton, submitting && { opacity: 0.7 }]}
        onPress={handleSubmit}
        disabled={submitting}
      >
        {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.submitText}>Criar usuário</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  label: { fontSize: 13, fontWeight: "700", color: colors.text, marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchLabel: { flex: 1, marginRight: 12, fontSize: 13, color: colors.text },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
    marginBottom: 40,
  },
  submitText: { color: "white", fontWeight: "700", fontSize: 15 },
});
