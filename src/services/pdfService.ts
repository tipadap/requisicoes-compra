import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Requisition } from "@/types";
import { formatCurrency, formatDateTime } from "@/utils/formatters";

function itemsRowsHtml(requisition: Requisition): string {
  return requisition.items
    .map(
      (it) => `
      <tr>
        <td>${it.description}</td>
        <td>${it.justification}</td>
        <td style="text-align:center">${it.quantity}</td>
        <td style="text-align:right">${formatCurrency(it.unitValue)}</td>
        <td style="text-align:right">${formatCurrency(it.subtotal)}</td>
      </tr>`
    )
    .join("");
}

export async function exportRequisitionPdf(requisition: Requisition): Promise<void> {
  if (requisition.status !== "approved") {
    throw new Error("Somente requisições aprovadas podem ser exportadas em PDF.");
  }

  const html = `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: Helvetica, Arial, sans-serif; color: #1A1A1A; padding: 24px; }
        h1 { font-size: 20px; color: #0B3D91; margin-bottom: 4px; }
        .muted { color: #6B7280; font-size: 12px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border: 1px solid #E2E5EA; padding: 8px; font-size: 12px; }
        th { background: #F5F6F8; text-align: left; }
        .total-row td { font-weight: bold; background: #F5F6F8; }
        .signature { margin-top: 60px; }
        .signature-line { border-top: 1px solid #1A1A1A; width: 280px; margin-top: 48px; padding-top: 6px; font-size: 12px; }
        .badge { display: inline-block; padding: 4px 10px; border-radius: 4px; background: #2E7D32; color: white; font-size: 12px; }
      </style>
    </head>
    <body>
      <h1>Requisição de Compra — Uso e Consumo</h1>
      <div class="muted">Requisição #${requisition.id}</div>
      <p><span class="badge">APROVADA</span></p>

      <p>
        <strong>Solicitante:</strong> ${requisition.requesterName}<br/>
        <strong>Área:</strong> ${requisition.area}<br/>
        <strong>Categoria:</strong> ${requisition.categoryName}<br/>
        <strong>Data da solicitação:</strong> ${formatDateTime(requisition.createdAt)}
      </p>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Justificativa</th>
            <th>Qtd.</th>
            <th>Valor unit.</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRowsHtml(requisition)}
          <tr class="total-row">
            <td colspan="4" style="text-align:right">TOTAL</td>
            <td style="text-align:right">${formatCurrency(requisition.totalValue)}</td>
          </tr>
        </tbody>
      </table>

      <div class="signature">
        <div class="signature-line">
          ${requisition.approverName}<br/>
          ${requisition.approverRoleLabel || "Gestor"}<br/>
          Aprovado em: ${requisition.decisionAt ? formatDateTime(requisition.decisionAt) : "-"}
        </div>
      </div>
    </body>
  </html>`;

  const { uri } = await Print.printToFileAsync({ html });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: `Requisição ${requisition.id}.pdf`,
    });
  }
}
