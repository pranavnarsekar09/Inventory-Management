import type { Product } from '@/services/api';

export function exportToCSV(products: Product[], filename = 'products') {
  const headers = ['Name', 'Description', 'Price', 'Quantity', 'Min Stock', 'Status'];
  const rows = products.map(p => [
    p.name,
    p.description ?? '',
    p.price.toFixed(2),
    p.quantity.toString(),
    p.minStock.toString(),
    p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.minStock ? 'Low Stock' : 'In Stock',
  ]);

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportToPDF(products: Product[], filename = 'products') {
  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('Inventory Report', 14, 22);
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  autoTable(doc, {
    startY: 36,
    head: [['Name', 'Description', 'Price', 'Qty', 'Min Stock', 'Status']],
    body: products.map(p => [
      p.name,
      p.description ?? '-',
      `$${p.price.toFixed(2)}`,
      p.quantity,
      p.minStock,
      p.quantity === 0 ? 'Out of Stock' : p.quantity <= p.minStock ? 'Low Stock' : 'In Stock',
    ]),
  });

  doc.save(`${filename}.pdf`);
}
