import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { colors } from "@/theme/colors";
import { useAuth } from "@/contexts/AuthContext";
import { Requisition } from "@/types";
import {
  subscribeRequisition,
  cancelRequisition,
  decideRequisition,
} from "@/services/requisitionService";
import { canApprove, canCancel, approverRoleLabel } from "@/utils/permissions";
import { formatCurrency, formatDateTime } from "@/utils/formatters";
import { exportRequisitionPdf } from "@/services/pdfService";
import StatusBadge from "@/components/StatusBadge";

export default function RequisitionDetailScreen({ route }: any) {
  const { requisitionId } = route.params;
  const { profile } = useAuth();
  const [requisition, setRequisition] = useState<Requisition | null>(null);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsub = subscribeRequisition(requisitionId, setRequisition);
    return unsub;
  }, [requisitionId]);

  if (!requisition || !profile) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const showApprovalActions = canApprove(profile, requisition);
  const showCancel = canCancel(profile, requisition);
  const showPdf = requisition.status === "approved";

  async function handleApprove() {
    setBusy(true);
    try {
      await decideRequisition(
        requisition!.id,
        profile!,
        approverRoleLabel(profile!, requisition!),
        "approved"
      );
    } catch {
      Alert.alert("Erro", "Não foi possível aprovar a requisição.");
    } finally {
      setBusy(false);
    }
  }

  async function handleReject() {
    if (!rejectionReason.trim()) {
      Alert.alert("Informe a justificativa da reprovação.");
      return;
    }
    setBusy(true);
    try {
      await decideRequisition(
        requisition!.id,
        profile!,
        approverRoleLabel(profile!, requisition!),
        "rejected",
        rejectionReason
      );
      setRejectModalVisible(false);
      setRejectionReason("");
    } catch {
      Alert.alert("Erro", "Não foi possível reprovar a requisição.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    Alert.alert("Cancelar requisição", "Tem certeza que deseja cancelar esta requisição?", [
      { text: "Voltar", style: "cancel" },
      {
        text: "Cancelar requisição",
        style: "destructive",
        onPress: async () => {
          setBusy(true);
          try {
            await cancelRequisition(requisition!.id);
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  async function handleExportPdf() {
    setBusy(true);
    try {
      await exportRequisitionPdf(requisition!);
    } catch (e: any) {
      Alert.alert("Erro", e?.message || "Não foi possível gerar o PDF.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={styles.headerRow}>
        <Text style={styles.category}>{requisition.categoryName}</Text>
        <StatusBadge status={requisition.status} />
      </View>

      <View style={styles.infoBox}>
        <InfoRow label="Solicitante" value={requisition.requesterName} />
        <InfoRow label="Área" value={requisition.area} />
        <InfoRow label="Data da solicitação" value={formatDateTime(requisition.createdAt)} />
        {requisition.decisionAt && (
          <InfoRow
            label={requisition.status === "approved" ? "Aprovada em" : "Reprovada em"}
            value={`${formatDateTime(requisition.decisionAt)} por ${requisition.approverName}`}
          />
        )}
        {requisition.status === "rejected" && requisition.rejectionReason && (
          <InfoRow label="Motivo da reprovação" value={requisition.rejectionReason} />
        )}
      </View>

      <Text style={styles.sectionTitle}>Itens</Text>
      {requisition.items.map((item) => (
        <View key={item.id} style={styles.itemCard}>
          <Text style={styles.itemDescription}>{item.description}</Text>
          <Text style={styles.itemJustification}>{item.justification}</Text>
          <View style={styles.itemFooter}>
            <Text style={styles.itemMeta}>
              {item.quantity} × {formatCurrency(item.unitValue)}
            </Text>
            <Text style={styles.itemSubtotal}>{formatCurrency(item.subtotal)}</Text>
          </View>
        </View>
      ))}

      <View style={styles.totalBox}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatCurrency(requisition.totalValue)}</Text>
      </View>

      {showApprovalActions && (
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, styles.approveButton]}
            onPress={handleApprove}
            disabled={busy}
          >
            <Text style={styles.actionButtonText}>Aprovar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => setRejectModalVisible(true)}
            disabled={busy}
          >
            <Text style={styles.actionButtonText}>Reprovar</Text>
          </TouchableOpacity>
        </View>
      )}

      {showCancel && (
        <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} disabled={busy}>
          <Text style={styles.cancelButtonText}>Cancelar requisição</Text>
        </TouchableOpacity>
      )}

      {showPdf && (
        <TouchableOpacity style={styles.pdfButton} onPress={handleExportPdf} disabled={busy}>
          <Text style={styles.pdfButtonText}>
            {busy ? "Gerando..." : "Salvar / compartilhar PDF assinado"}
          </Text>
        </TouchableOpacity>
      )}

      <Modal visible={rejectModalVisible} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Justificativa da reprovação</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Explique o motivo da reprovação"
              value={rejectionReason}
              onChangeText={setRejectionReason}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setRejectModalVisible(false)}>
                <Text style={styles.modalCancel}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleReject} disabled={busy}>
                <Text style={styles.modalConfirm}>Confirmar reprovação</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  category: { fontSize: 18, fontWeight: "800", color: colors.text },
  infoBox: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  infoRow: { marginBottom: 8 },
  infoLabel: { fontSize: 11, color: colors.textMuted, textTransform: "uppercase" },
  infoValue: { fontSize: 14, color: colors.text, fontWeight: "600" },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginBottom: 8, color: colors.text },
  itemCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  itemDescription: { fontWeight: "700", color: colors.text, marginBottom: 4 },
  itemJustification: { color: colors.textMuted, fontSize: 13, marginBottom: 8 },
  itemFooter: { flexDirection: "row", justifyContent: "space-between" },
  itemMeta: { color: colors.textMuted, fontSize: 12 },
  itemSubtotal: { fontWeight: "700", color: colors.primary },
  totalBox: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  totalLabel: { fontSize: 14, color: colors.textMuted, fontWeight: "600" },
  totalValue: { fontSize: 20, fontWeight: "800", color: colors.primary },
  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  actionButton: { flex: 1, borderRadius: 8, paddingVertical: 14, alignItems: "center" },
  approveButton: { backgroundColor: colors.success },
  rejectButton: { backgroundColor: colors.danger },
  actionButtonText: { color: "white", fontWeight: "700" },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  cancelButtonText: { color: colors.danger, fontWeight: "700" },
  pdfButton: { backgroundColor: colors.secondary, borderRadius: 8, paddingVertical: 14, alignItems: "center" },
  pdfButtonText: { color: "white", fontWeight: "700" },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 24 },
  modalCard: { backgroundColor: "white", borderRadius: 12, padding: 20 },
  modalTitle: { fontWeight: "700", fontSize: 16, marginBottom: 12, color: colors.text },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    minHeight: 80,
    textAlignVertical: "top",
  },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 20, marginTop: 16 },
  modalCancel: { color: colors.textMuted, fontWeight: "600" },
  modalConfirm: { color: colors.danger, fontWeight: "700" },
});
