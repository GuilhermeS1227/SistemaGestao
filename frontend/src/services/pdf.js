import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { formatarMoeda, formatarDataHora } from "./formatar";

const COR_PRIMARIA = [37, 99, 235];

function cabecalho(doc, titulo) {
  doc.setFontSize(18);
  doc.text(titulo, 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text("Sistema de Gestão", 14, 27);
  doc.text(`Gerado em ${formatarDataHora(new Date())}`, 14, 32);
  doc.setTextColor(0);
}

// Relatório com todas as vendas
export function gerarPdfResumoVendas(vendas) {
  const doc = new jsPDF();

  cabecalho(doc, "Relatório de vendas");

  autoTable(doc, {
    startY: 38,
    head: [["Nº", "Data", "Cliente", "Itens", "Total"]],
    body: vendas.map((v) => [
      `#${v.id}`,
      formatarDataHora(v.dataVenda),
      v.clienteNome,
      v.itens.length,
      formatarMoeda(v.total),
    ]),
    headStyles: { fillColor: COR_PRIMARIA },
    columnStyles: {
      3: { halign: "center" },
      4: { halign: "right" },
    },
  });

  const totalGeral = vendas.reduce((soma, v) => soma + v.total, 0);
  const y = (doc.lastAutoTable?.finalY ?? 40) + 10;

  doc.setFontSize(12);
  doc.text(`Quantidade de vendas: ${vendas.length}`, 14, y);
  doc.text(`Total geral: ${formatarMoeda(totalGeral)}`, 14, y + 7);

  doc.save("relatorio-vendas.pdf");
}

// Comprovante de uma venda
export function gerarPdfComprovante(venda) {
  const doc = new jsPDF();

  cabecalho(doc, `Comprovante de venda #${venda.id}`);

  doc.setFontSize(11);
  doc.text(`Cliente: ${venda.clienteNome}`, 14, 42);
  doc.text(`Data: ${formatarDataHora(venda.dataVenda)}`, 14, 49);

  autoTable(doc, {
    startY: 57,
    head: [["Produto", "Qtd", "Preço", "Subtotal"]],
    body: venda.itens.map((i) => [
      i.produtoNome,
      i.quantidade,
      formatarMoeda(i.precoUnitario),
      formatarMoeda(i.subtotal),
    ]),
    headStyles: { fillColor: COR_PRIMARIA },
    columnStyles: {
      1: { halign: "center" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  const y = (doc.lastAutoTable?.finalY ?? 60) + 12;

  doc.setFontSize(14);
  doc.text(`Total: ${formatarMoeda(venda.total)}`, 196, y, { align: "right" });

  doc.save(`comprovante-venda-${venda.id}.pdf`);
}