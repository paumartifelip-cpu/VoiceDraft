import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { DocumentData } from "../types";

// Extender el tipo de jsPDF para incluir autoTable
interface jsPDFWithPlugin extends jsPDF {
  autoTable: (options: any) => jsPDF;
}

export function generateProfessionalPDF(data: DocumentData) {
  const doc = new jsPDF() as jsPDFWithPlugin;
  const pageWidth = doc.internal.pageSize.width;

  // Header
  doc.setFontSize(22);
  doc.setTextColor(40, 40, 40);
  doc.text(data.title.toUpperCase(), 20, 30);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Fecha: ${data.date || new Date().toLocaleDateString()}`, 20, 38);
  doc.text(`Tipo: ${data.type.replace('_', ' ').toUpperCase()}`, 20, 43);

  // Issuer Info (Pau Martí)
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text("EMISOR:", pageWidth - 80, 30);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Pau Martí", pageWidth - 80, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("NIF: 49721527N", pageWidth - 80, 43);

  // Client Info
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text("CLIENTE:", 20, 60);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(data.clientName, 20, 68);
  doc.setFont("helvetica", "normal");
  
  let currentY = 73;
  if (data.clientCompany) {
    doc.setFontSize(11);
    doc.text(data.clientCompany, 20, currentY);
    currentY += 5;
  }
  if (data.clientEmail) {
    doc.setFontSize(10);
    doc.text(data.clientEmail, 20, currentY);
  }

  // Table
  const tableRows = data.items.map(item => [
    item.description,
    item.quantity.toString(),
    `${item.price.toFixed(2)} ${data.currency}`,
    `${item.total.toFixed(2)} ${data.currency}`
  ]);

  doc.autoTable({
    startY: 85,
    head: [['Descripción', 'Cant.', 'Precio Unit.', 'Total']],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59] }, // Slate-800
    styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'center' },
      2: { halign: 'right' },
      3: { halign: 'right' }
    }
  });

  // Totals
  const finalY = (doc as any).lastAutoTable.finalY || 150;
  doc.setFontSize(12);
  doc.text(`TOTAL:`, pageWidth - 80, finalY + 20);
  doc.setFontSize(16);
  doc.text(`${data.totalAmount.toFixed(2)} ${data.currency}`, pageWidth - 40, finalY + 20, { align: 'right' });

  // Notes
  if (data.notes) {
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("NOTAS:", 20, finalY + 40);
    const splitNotes = doc.splitTextToSize(data.notes, pageWidth - 40);
    doc.text(splitNotes, 20, finalY + 48);
  }

  // Footer
  doc.setFontSize(8);
  doc.text("Generado automáticamente por VoiceDraft AI", pageWidth / 2, doc.internal.pageSize.height - 10, { align: 'center' });

  return doc;
}

export function downloadPDF(doc: jsPDF, filename: string) {
  doc.save(`${filename}.pdf`);
}

export function getPDFBlob(doc: jsPDF) {
  return doc.output('blob');
}
