import React from "react";
import * as XLSX from "xlsx-js-style";

const DownloadReportButton = ({ orders }) => {
  const handleDownload = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthName = new Date().toLocaleDateString("id-ID", { month: "long" });

    const filteredOrders = orders.filter((order) => {
      const orderDate = new Date(order.created_at);
      const isIncome = ["completed", "delivered", "picked_up"].includes(order.status);
      return (
        orderDate.getMonth() === currentMonth &&
        orderDate.getFullYear() === currentYear &&
        isIncome
      );
    });

    if (filteredOrders.length === 0) {
      alert("Tidak ada data pendapatan selesai untuk bulan ini.");
      return;
    }

    const qrisOrders = filteredOrders.filter(
      (o) => o.payment_method === "qris" || !o.is_walkin
    );

    const cashOrders = filteredOrders.filter(
      (o) => o.payment_method === "cash"
    );

    const totalQris = qrisOrders.reduce(
      (sum, o) => sum + Number(o.total_amount || 0),
      0
    );

    const totalCash = cashOrders.reduce(
      (sum, o) => sum + Number(o.total_amount || 0),
      0
    );

    const grandTotal = totalQris + totalCash;

    const styles = {
      title: {
        font: { bold: true, sz: 14, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "2563EB" } },
        alignment: { horizontal: "center", vertical: "center" },
      },
      header: {
        font: { bold: true, color: { rgb: "000000" } },
        fill: { fgColor: { rgb: "E2E8F0" } },
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
        alignment: { horizontal: "center", vertical: "center" },
      },
      cell: {
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
        alignment: { vertical: "center" },
      },
      currency: {
        border: {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
        alignment: { horizontal: "right", vertical: "center" },
        numFmt: '"Rp" #,##0',
      },
      total: {
        font: { bold: true },
        fill: { fgColor: { rgb: "FEF3C7" } },
        border: {
          top: { style: "medium" },
          bottom: { style: "medium" },
          left: { style: "thin" },
          right: { style: "thin" },
        },
        numFmt: '"Rp" #,##0',
      },
    };

    let rows = [];

    rows.push([
      {
        v: `LAPORAN PENDAPATAN - ${monthName.toUpperCase()} ${currentYear}`,
        s: styles.title,
      },
    ]);
    rows.push([""]);

    rows.push([{ v: "RINGKASAN PENDAPATAN", s: { font: { bold: true } } }]);
    rows.push([
      { v: "Metode Pembayaran", s: styles.header },
      { v: "Jumlah Order", s: styles.header },
      { v: "Total Pendapatan", s: styles.header },
    ]);
    rows.push([
      { v: "QRIS", s: styles.cell },
      { v: qrisOrders.length, s: styles.cell },
      { v: totalQris, s: styles.currency },
    ]);
    rows.push([
      { v: "CASH", s: styles.cell },
      { v: cashOrders.length, s: styles.cell },
      { v: totalCash, s: styles.currency },
    ]);
    rows.push([
      { v: "TOTAL KESELURUHAN", s: styles.total },
      { v: filteredOrders.length, s: styles.total },
      { v: grandTotal, s: styles.total },
    ]);

    rows.push([""]);
    rows.push([""]);

    rows.push([{ v: "DETAIL TRANSAKSI", s: { font: { bold: true } } }]);

    const headers = [
      "No",
      "Tanggal",
      "Invoice",
      "Pelanggan",
      "Metode",
      "Layanan",
      "Nominal",
    ];
    rows.push(headers.map((h) => ({ v: h, s: styles.header })));

    filteredOrders.forEach((order, index) => {
      rows.push([
        { v: index + 1, s: styles.cell },
        { v: new Date(order.created_at).toLocaleDateString("id-ID"), s: styles.cell },
        { v: order.invoice_id || `#${order.id}`, s: styles.cell },
        { v: order.customer_name || order.customer?.name || "Guest", s: styles.cell },
        { v: (order.payment_method || "qris").toUpperCase(), s: styles.cell },
        { v: order.service_name || order.service, s: styles.cell },
        { v: Number(order.total_amount || 0), s: styles.currency },
      ]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(rows);

    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
    worksheet["!cols"] = [
      { wch: 5 },
      { wch: 15 },
      { wch: 15 },
      { wch: 25 },
      { wch: 12 },
      { wch: 20 },
      { wch: 20 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Bulanan");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Laporan_Pendapatan_${monthName}_${currentYear}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleDownload}
      className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2 font-bold text-sm"
    >
      <i className="fas fa-file-excel"></i> Download Laporan
    </button>
  );
};

export default DownloadReportButton;
